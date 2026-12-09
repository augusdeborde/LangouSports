"use client";

import { useQuery } from "@tanstack/react-query";
import { getLeagueById } from "@/config/leagues";
import {
  fetchEspnTeamDetail,
  fetchFavoriteTeamsSnapshots,
} from "@/services/espnTeamMapper";
import {
  FavoriteTeamsSnapshotsResponse,
  TeamDetailResponse,
  TeamRef,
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
