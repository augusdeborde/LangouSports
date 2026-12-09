"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_FAVORITE_LEAGUE_IDS, getLeagueById } from "@/config/leagues";
import { TeamRef } from "@/types/sports";

const GUEST_LEAGUES_KEY = "pulse-sports-favorites-v1";
const GUEST_TEAMS_KEY = "pulse-sports-favorite-teams-v1";
const ACTIVE_PROFILE_KEY = "pulse-sports-active-profile-v1";
const KNOWN_PROFILES_KEY = "pulse-sports-known-profiles-v1";
const PROFILE_PREFIX = "pulse-sports-profile-v1:";

export interface KnownProfile {
  id: string;
  displayName: string;
}

export interface StoredProfileData {
  id: string;
  displayName: string;
  favoriteLeagues: string[];
  favoriteTeams: TeamRef[];
  updatedAt: string;
}

export type ProfileSyncStatus = "guest" | "syncing" | "synced" | "local";

export function normalizeProfileId(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function sanitizeLeagues(raw: unknown): string[] {
  if (!Array.isArray(raw)) return DEFAULT_FAVORITE_LEAGUE_IDS;
  return raw.filter(
    (id): id is string => typeof id === "string" && Boolean(getLeagueById(id))
  );
}

function sanitizeTeams(raw: unknown): TeamRef[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (t): t is TeamRef =>
      Boolean(
        t &&
          typeof t.teamId === "string" &&
          typeof t.leagueId === "string" &&
          typeof t.name === "string" &&
          (t.sport === "soccer" || t.sport === "basketball")
      )
  );
}

function readJsonStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchRemoteProfile(
  id: string
): Promise<{ supported: boolean; profile?: StoredProfileData }> {
  try {
    const res = await fetch(
      `/api/profiles?name=${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return { supported: false };
    }
    if (!res.ok) {
      return { supported: res.status !== 404 };
    }
    const data = (await res.json()) as {
      exists?: boolean;
      profile?: StoredProfileData;
    };
    if (data.exists && data.profile) {
      return {
        supported: true,
        profile: {
          ...data.profile,
          favoriteLeagues: sanitizeLeagues(data.profile.favoriteLeagues),
          favoriteTeams: sanitizeTeams(data.profile.favoriteTeams),
        },
      };
    }
    return { supported: true };
  } catch {
    return { supported: false };
  }
}

async function saveRemoteProfile(profile: StoredProfileData): Promise<boolean> {
  try {
    const res = await fetch("/api/profiles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const contentType = res.headers.get("content-type") ?? "";
    return res.ok && contentType.includes("application/json");
  } catch {
    return false;
  }
}

export function useUserProfile() {
  const [activeProfile, setActiveProfile] = useState<KnownProfile | null>(null);
  const [knownProfiles, setKnownProfiles] = useState<KnownProfile[]>([]);
  const [favoriteLeagues, setFavoriteLeagues] = useState<string[]>(
    DEFAULT_FAVORITE_LEAGUE_IDS
  );
  const [favoriteTeams, setFavoriteTeams] = useState<TeamRef[]>([]);
  const [syncStatus, setSyncStatus] = useState<ProfileSyncStatus>("guest");
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const activeProfileRef = useRef<KnownProfile | null>(null);
  activeProfileRef.current = activeProfile;

  const rememberProfile = useCallback((profile: KnownProfile) => {
    setKnownProfiles((prev) => {
      const filtered = prev.filter((p) => p.id !== profile.id);
      const next = [profile, ...filtered].slice(0, 8);
      writeJsonStorage(KNOWN_PROFILES_KEY, next);
      return next;
    });
  }, []);

  // Load initial state from localStorage (+ sync active profile with Cloudflare KV if available)
  useEffect(() => {
    const known = readJsonStorage<KnownProfile[]>(KNOWN_PROFILES_KEY);
    if (Array.isArray(known)) {
      setKnownProfiles(known);
    }

    const active = readJsonStorage<KnownProfile>(ACTIVE_PROFILE_KEY);
    if (active?.id) {
      setActiveProfile(active);
      const localProfile = readJsonStorage<StoredProfileData>(
        `${PROFILE_PREFIX}${active.id}`
      );
      if (localProfile) {
        setFavoriteLeagues(sanitizeLeagues(localProfile.favoriteLeagues));
        setFavoriteTeams(sanitizeTeams(localProfile.favoriteTeams));
      }
      setSyncStatus("local");
      setHydrated(true);

      void (async () => {
        const remote = await fetchRemoteProfile(active.id);
        if (
          activeProfileRef.current?.id === active.id &&
          remote.supported &&
          remote.profile
        ) {
          setFavoriteLeagues(remote.profile.favoriteLeagues);
          setFavoriteTeams(remote.profile.favoriteTeams);
          writeJsonStorage(`${PROFILE_PREFIX}${active.id}`, remote.profile);
          setSyncStatus("synced");
        }
      })();
      return;
    }

    // Guest mode fallback
    const guestLeagues = readJsonStorage<unknown>(GUEST_LEAGUES_KEY);
    const guestTeams = readJsonStorage<unknown>(GUEST_TEAMS_KEY);
    if (guestLeagues) setFavoriteLeagues(sanitizeLeagues(guestLeagues));
    if (guestTeams) setFavoriteTeams(sanitizeTeams(guestTeams));
    setSyncStatus("guest");
    setHydrated(true);
  }, []);

  // Persist whenever favoriteLeagues or favoriteTeams change after hydration
  const persistCurrentState = useCallback(
    (nextLeagues: string[], nextTeams: TeamRef[]) => {
      const profile = activeProfileRef.current;
      if (!profile) {
        writeJsonStorage(GUEST_LEAGUES_KEY, nextLeagues);
        writeJsonStorage(GUEST_TEAMS_KEY, nextTeams);
        setSyncStatus("guest");
        return;
      }

      const payload: StoredProfileData = {
        id: profile.id,
        displayName: profile.displayName,
        favoriteLeagues: nextLeagues,
        favoriteTeams: nextTeams,
        updatedAt: new Date().toISOString(),
      };
      writeJsonStorage(`${PROFILE_PREFIX}${profile.id}`, payload);
      setSyncStatus("syncing");

      void saveRemoteProfile(payload).then((ok) => {
        if (activeProfileRef.current?.id === profile.id) {
          setSyncStatus(ok ? "synced" : "local");
        }
      });
    },
    []
  );

  const signIn = useCallback(
    async (rawName: string): Promise<boolean> => {
      const displayName = rawName.trim().slice(0, 40);
      const id = normalizeProfileId(displayName);
      if (!id) return false;

      setIsLoadingProfile(true);
      const profileMeta: KnownProfile = { id, displayName };
      setActiveProfile(profileMeta);
      activeProfileRef.current = profileMeta;
      writeJsonStorage(ACTIVE_PROFILE_KEY, profileMeta);
      rememberProfile(profileMeta);

      const localExisting = readJsonStorage<StoredProfileData>(
        `${PROFILE_PREFIX}${id}`
      );
      const remote = await fetchRemoteProfile(id);

      let resolvedLeagues = DEFAULT_FAVORITE_LEAGUE_IDS;
      let resolvedTeams: TeamRef[] = [];

      if (remote.supported && remote.profile) {
        resolvedLeagues = remote.profile.favoriteLeagues;
        resolvedTeams = remote.profile.favoriteTeams;
        const resolvedDisplay = remote.profile.displayName || displayName;
        const updatedMeta = { id, displayName: resolvedDisplay };
        setActiveProfile(updatedMeta);
        activeProfileRef.current = updatedMeta;
        writeJsonStorage(ACTIVE_PROFILE_KEY, updatedMeta);
        rememberProfile(updatedMeta);
        writeJsonStorage(`${PROFILE_PREFIX}${id}`, remote.profile);
        setSyncStatus("synced");
      } else if (localExisting) {
        resolvedLeagues = sanitizeLeagues(localExisting.favoriteLeagues);
        resolvedTeams = sanitizeTeams(localExisting.favoriteTeams);
        if (remote.supported) {
          const synced = await saveRemoteProfile({
            ...localExisting,
            favoriteLeagues: resolvedLeagues,
            favoriteTeams: resolvedTeams,
          });
          setSyncStatus(synced ? "synced" : "local");
        } else {
          setSyncStatus("local");
        }
      } else {
        const fresh: StoredProfileData = {
          id,
          displayName,
          favoriteLeagues: DEFAULT_FAVORITE_LEAGUE_IDS,
          favoriteTeams: [],
          updatedAt: new Date().toISOString(),
        };
        writeJsonStorage(`${PROFILE_PREFIX}${id}`, fresh);
        if (remote.supported) {
          const synced = await saveRemoteProfile(fresh);
          setSyncStatus(synced ? "synced" : "local");
        } else {
          setSyncStatus("local");
        }
      }

      setFavoriteLeagues(resolvedLeagues);
      setFavoriteTeams(resolvedTeams);
      setIsLoadingProfile(false);
      return true;
    },
    [rememberProfile]
  );

  const signOut = useCallback(() => {
    setActiveProfile(null);
    activeProfileRef.current = null;
    try {
      window.localStorage.removeItem(ACTIVE_PROFILE_KEY);
    } catch {
      // ignore
    }

    const guestLeagues = readJsonStorage<unknown>(GUEST_LEAGUES_KEY);
    const guestTeams = readJsonStorage<unknown>(GUEST_TEAMS_KEY);
    setFavoriteLeagues(
      guestLeagues ? sanitizeLeagues(guestLeagues) : DEFAULT_FAVORITE_LEAGUE_IDS
    );
    setFavoriteTeams(guestTeams ? sanitizeTeams(guestTeams) : []);
    setSyncStatus("guest");
  }, []);

  const toggleFavoriteLeague = useCallback(
    (leagueId: string) => {
      setFavoriteLeagues((prev) => {
        const next = prev.includes(leagueId)
          ? prev.filter((id) => id !== leagueId)
          : [...prev, leagueId];
        persistCurrentState(next, favoriteTeams);
        return next;
      });
    },
    [favoriteTeams, persistCurrentState]
  );

  const isFavoriteLeague = useCallback(
    (leagueId: string) => favoriteLeagues.includes(leagueId),
    [favoriteLeagues]
  );

  const isFavoriteTeam = useCallback(
    (leagueId: string, teamId: string) =>
      favoriteTeams.some(
        (t) => t.leagueId === leagueId && t.teamId === teamId
      ),
    [favoriteTeams]
  );

  const toggleFavoriteTeam = useCallback(
    (team: TeamRef) => {
      setFavoriteTeams((prev) => {
        const exists = prev.some(
          (t) => t.leagueId === team.leagueId && t.teamId === team.teamId
        );
        const next = exists
          ? prev.filter(
              (t) => !(t.leagueId === team.leagueId && t.teamId === team.teamId)
            )
          : [...prev, team];
        persistCurrentState(favoriteLeagues, next);
        return next;
      });
    },
    [favoriteLeagues, persistCurrentState]
  );

  const removeFavoriteTeam = useCallback(
    (leagueId: string, teamId: string) => {
      setFavoriteTeams((prev) => {
        const next = prev.filter(
          (t) => !(t.leagueId === leagueId && t.teamId === teamId)
        );
        persistCurrentState(favoriteLeagues, next);
        return next;
      });
    },
    [favoriteLeagues, persistCurrentState]
  );

  return {
    hydrated,
    activeProfile,
    knownProfiles,
    syncStatus,
    isLoadingProfile,
    signIn,
    signOut,
    favoriteLeagues,
    toggleFavoriteLeague,
    isFavoriteLeague,
    favoriteTeams,
    isFavoriteTeam,
    toggleFavoriteTeam,
    removeFavoriteTeam,
  };
}
