"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_FAVORITE_LEAGUE_IDS, getLeagueById } from "@/config/leagues";

const STORAGE_KEY = "pulse-sports-favorites-v1";

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(
    DEFAULT_FAVORITE_LEAGUE_IDS
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is string =>
              typeof id === "string" && Boolean(getLeagueById(id))
          );
          setFavorites(valid);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage write errors
    }
  }, [favorites, hydrated]);

  const toggleFavorite = useCallback((leagueId: string) => {
    setFavorites((prev) =>
      prev.includes(leagueId)
        ? prev.filter((id) => id !== leagueId)
        : [...prev, leagueId]
    );
  }, []);

  const isFavorite = useCallback(
    (leagueId: string) => favorites.includes(leagueId),
    [favorites]
  );

  return {
    favorites,
    hydrated,
    toggleFavorite,
    isFavorite,
  };
}
