"use client";

import { useCallback, useEffect, useState } from "react";
import { TeamRef } from "@/types/sports";

const STORAGE_KEY = "pulse-sports-favorite-teams-v1";

export function getTeamStorageKey(leagueId: string, teamId: string): string {
  return `${leagueId}:${teamId}`;
}

export function useFavoriteTeams() {
  const [favoriteTeams, setFavoriteTeams] = useState<TeamRef[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (t): t is TeamRef =>
              Boolean(
                t &&
                  typeof t.teamId === "string" &&
                  typeof t.leagueId === "string" &&
                  typeof t.name === "string" &&
                  (t.sport === "soccer" || t.sport === "basketball")
              )
          );
          setFavoriteTeams(valid);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteTeams));
    } catch {
      // Ignore storage errors
    }
  }, [favoriteTeams, hydrated]);

  const isFavoriteTeam = useCallback(
    (leagueId: string, teamId: string) =>
      favoriteTeams.some(
        (t) => t.leagueId === leagueId && t.teamId === teamId
      ),
    [favoriteTeams]
  );

  const toggleFavoriteTeam = useCallback((team: TeamRef) => {
    setFavoriteTeams((prev) => {
      const exists = prev.some(
        (t) => t.leagueId === team.leagueId && t.teamId === team.teamId
      );
      if (exists) {
        return prev.filter(
          (t) => !(t.leagueId === team.leagueId && t.teamId === team.teamId)
        );
      }
      return [...prev, team];
    });
  }, []);

  const removeFavoriteTeam = useCallback((leagueId: string, teamId: string) => {
    setFavoriteTeams((prev) =>
      prev.filter((t) => !(t.leagueId === leagueId && t.teamId === teamId))
    );
  }, []);

  return {
    favoriteTeams,
    hydrated,
    isFavoriteTeam,
    toggleFavoriteTeam,
    removeFavoriteTeam,
  };
}
