"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  fetchEspnFavoritesScoreboard,
  fetchEspnScoreboard,
  fetchEspnStandings,
} from "@/services/espnMapper";
import { RefreshIntervalOption } from "@/types/settings";
import {
  FavoritesScoreboardResponse,
  LeagueConfig,
  ScoreboardResponse,
  StandingsResponse,
  UnifiedMatch,
} from "@/types/sports";
import { playScoreChime, sendScoreDesktopNotification } from "@/lib/sound";

function toRefetchMs(sec: RefreshIntervalOption): number | false {
  if (!sec || sec <= 0) return false;
  return sec * 1000;
}

export function useScoreboard(
  league: LeagueConfig | null,
  dates?: string,
  enabled = true,
  refreshIntervalSec: RefreshIntervalOption = 30
) {
  return useQuery<ScoreboardResponse>({
    queryKey: ["scoreboard", league?.sport, league?.slug, dates ?? "live"],
    queryFn: () => {
      if (!league) throw new Error("Aucune ligue sélectionnée");
      return fetchEspnScoreboard(league, dates);
    },
    enabled: Boolean(league) && enabled,
    refetchInterval: toRefetchMs(refreshIntervalSec),
    refetchIntervalInBackground: false,
  });
}

export function useStandings(league: LeagueConfig | null, enabled = true) {
  return useQuery<StandingsResponse>({
    queryKey: ["standings", league?.sport, league?.slug],
    queryFn: () => {
      if (!league) throw new Error("Aucune ligue sélectionnée");
      return fetchEspnStandings(league);
    },
    enabled: Boolean(league) && enabled,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });
}

export function useFavoritesScoreboard(
  leagueIds: string[],
  dates?: string,
  enabled = true,
  refreshIntervalSec: RefreshIntervalOption = 30
) {
  const joined = leagueIds.join(",");
  return useQuery<FavoritesScoreboardResponse>({
    queryKey: ["favorites-scoreboard", joined, dates ?? "live"],
    queryFn: () => fetchEspnFavoritesScoreboard(leagueIds, dates),
    enabled: enabled && leagueIds.length > 0,
    refetchInterval: toRefetchMs(refreshIntervalSec),
    refetchIntervalInBackground: false,
  });
}

/**
 * Tracks elapsed seconds since the last data update for the live status pill.
 */
export function useElapsedSeconds(dataUpdatedAt: number): number {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!dataUpdatedAt) {
      setSeconds(0);
      return;
    }

    const update = () => {
      setSeconds(Math.max(0, Math.floor((Date.now() - dataUpdatedAt) / 1000)));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [dataUpdatedAt]);

  return seconds;
}

/**
 * Computes a signature for each competitor's score (or set scores for tennis)
 * and returns the set of competitor keys ("matchId:competitorId") whose score
 * changed between refreshes so the UI can trigger a highlight flash, sound chime,
 * or desktop notification.
 */
export function useScoreFlashTracker(
  matches: UnifiedMatch[],
  options?: {
    flashEnabled?: boolean;
    soundAlert?: boolean;
    desktopNotifications?: boolean;
  }
): Set<string> {
  const prevScoresRef = useRef<Map<string, string>>(new Map());
  const [flashingKeys, setFlashingKeys] = useState<Set<string>>(new Set());

  const flashEnabled = options?.flashEnabled ?? true;
  const soundAlert = options?.soundAlert ?? false;
  const desktopNotifications = options?.desktopNotifications ?? false;

  useEffect(() => {
    if (!matches || matches.length === 0) return;

    const changed = new Set<string>();
    const changedMatches: UnifiedMatch[] = [];
    const nextMap = new Map(prevScoresRef.current);

    for (const match of matches) {
      let matchChanged = false;
      for (const comp of match.competitors) {
        const key = `${match.id}:${comp.id}`;
        const setSig = comp.setScores
          ? comp.setScores
              .map(
                (s) =>
                  `${s.games}${s.tiebreak !== undefined ? `(${s.tiebreak})` : ""}`
              )
              .join("-")
          : "";
        const signature = `${comp.score}|${setSig}`;

        const prev = prevScoresRef.current.get(key);
        if (prev !== undefined && prev !== signature) {
          changed.add(key);
          matchChanged = true;
        }
        nextMap.set(key, signature);
      }
      if (matchChanged) {
        changedMatches.push(match);
      }
    }

    prevScoresRef.current = nextMap;

    if (changed.size > 0) {
      if (soundAlert) {
        playScoreChime();
      }
      if (desktopNotifications && changedMatches[0]) {
        const m = changedMatches[0];
        sendScoreDesktopNotification(
          `${m.leagueShortName} • Score mis à jour`,
          `${m.competitors[0].shortName} ${m.competitors[0].score} - ${m.competitors[1].score} ${m.competitors[1].shortName}`
        );
      }

      if (flashEnabled) {
        setFlashingKeys(changed);
        const timer = window.setTimeout(() => {
          setFlashingKeys(new Set());
        }, 2200);
        return () => window.clearTimeout(timer);
      }
    }
  }, [matches, flashEnabled, soundAlert, desktopNotifications]);

  return flashingKeys;
}
