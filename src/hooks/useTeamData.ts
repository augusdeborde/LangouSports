"use client";

import { useQuery } from "@tanstack/react-query";
import { getLeagueById } from "@/config/leagues";
import { fetchEspnMatchDetail } from "@/services/espnMatchMapper";
import {
  fetchPlayerDetail,
  searchEspnGlobal,
} from "@/services/espnSearchService";
import {
  fetchEspnTeamDetail,
  fetchFavoriteTeamsSnapshots,
} from "@/services/espnTeamMapper";
import {
  FavoriteTeamsSnapshotsResponse,
  GlobalSearchResults,
  MatchDetailResponse,
  PlayerDetailResponse,
  SearchPlayerResult,
  TeamDetailResponse,
  TeamRef,
  UnifiedMatch,
} from "@/types/sports";

const AUTO_REFRESH_MS = 30_000;

export function useTeamDetail(team: TeamRef | null) {
  return useQuery<TeamDetailResponse>({
    queryKey: ["team-detail", team?.sport, team?.leagueId, team?.teamId],
    queryFn: () => {
      if (!team) throw new Error("Aucune équipe sélectionnée");
      const league = getLeagueById(team.leagueId);
      if (!league) throw new Error(`Compétition inconnue : ${team.leagueId}`);
      return fetchEspnTeamDetail(league, team.teamId);
    },
    enabled: Boolean(team),
    staleTime: 20_000,
    refetchInterval: AUTO_REFRESH_MS * 2,
    refetchIntervalInBackground: false,
  });
}

export function useFavoriteTeamsSnapshots(teams: TeamRef[], enabled = true) {
  const param = teams.map((t) => `${t.leagueId}:${t.teamId}`).join(",");
  return useQuery<FavoriteTeamsSnapshotsResponse>({
    queryKey: ["favorite-teams-snapshots", param],
    queryFn: () => fetchFavoriteTeamsSnapshots(teams),
    enabled: enabled && teams.length > 0,
    refetchInterval: AUTO_REFRESH_MS,
    refetchIntervalInBackground: false,
  });
}

export function useMatchDetail(match: UnifiedMatch | null) {
  return useQuery<MatchDetailResponse>({
    queryKey: ["match-detail", match?.sport, match?.leagueId, match?.id],
    queryFn: () => {
      if (!match) throw new Error("Aucun match sélectionné");
      return fetchEspnMatchDetail(match);
    },
    enabled: Boolean(match) && match?.sport !== "tennis",
    staleTime: 20_000,
    refetchInterval: match?.state === "live" ? AUTO_REFRESH_MS : false,
    refetchIntervalInBackground: false,
  });
}

export function useGlobalSearch(query: string) {
  const trimmed = query.trim();
  return useQuery<GlobalSearchResults>({
    queryKey: ["global-search", trimmed.toLowerCase()],
    queryFn: () => searchEspnGlobal(trimmed),
    enabled: trimmed.length >= 1,
    staleTime: 60_000,
  });
}

export function usePlayerDetail(player: SearchPlayerResult | null) {
  return useQuery<PlayerDetailResponse>({
    queryKey: ["player-detail", player?.sport, player?.athleteId],
    queryFn: () => {
      if (!player) throw new Error("Aucun joueur sélectionné");
      return fetchPlayerDetail(player);
    },
    enabled: Boolean(player),
    staleTime: 60_000,
  });
}
