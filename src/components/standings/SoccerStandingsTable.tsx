"use client";

import { Heart } from "lucide-react";
import {
  SoccerStandingGroup,
  SoccerStandingZone,
  TeamRef,
} from "@/types/sports";
import { cn } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface SoccerStandingsTableProps {
  leagueId: string;
  groups: SoccerStandingGroup[];
  seasonName?: string;
  onSelectTeam?: (team: TeamRef) => void;
  isFavoriteTeam?: (leagueId: string, teamId: string) => boolean;
  onToggleFavoriteTeam?: (team: TeamRef) => void;
}

export function SoccerStandingsTable({
  leagueId,
  groups,
  seasonName,
  onSelectTeam,
  isFavoriteTeam,
  onToggleFavoriteTeam,
}: SoccerStandingsTableProps) {
  if (groups.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-400">
        Aucun classement disponible pour cette compétition actuellement.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        // Extract unique zones for legend
        const legendMap = new Map<string, SoccerStandingZone>();
        for (const row of group.rows) {
          if (row.zone && !legendMap.has(row.zone.label)) {
            legendMap.set(row.zone.label, row.zone);
          }
        }
        const legendItems = Array.from(legendMap.values());

        return (
          <div
            key={group.name}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-100">
                {group.name}
              </h3>
              {seasonName && (
                <span className="font-mono text-xs text-zinc-500">
                  {seasonName}
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-[11px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-950/40">
                    <th className="py-3 pl-4 pr-2 w-12">#</th>
                    <th className="py-3 px-2">Club</th>
                    <th className="py-3 px-2.5 text-center">MJ</th>
                    <th className="py-3 px-2.5 text-center">V</th>
                    <th className="py-3 px-2.5 text-center">N</th>
                    <th className="py-3 px-2.5 text-center">D</th>
                    <th className="py-3 px-2.5 text-center hidden sm:table-cell">
                      BP:BC
                    </th>
                    <th className="py-3 px-2.5 text-center">Diff</th>
                    <th className="py-3 pl-2.5 pr-5 text-right">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50 text-sm">
                  {group.rows.map((row) => {
                    const teamRef: TeamRef = {
                      sport: "soccer",
                      leagueId,
                      teamId: row.teamId,
                      name: row.teamName,
                      shortName: row.shortName,
                      abbreviation: row.abbreviation,
                      logo: row.logo,
                    };
                    const isFav =
                      isFavoriteTeam?.(leagueId, row.teamId) ?? false;

                    return (
                      <tr
                        key={row.teamId}
                        onClick={() => onSelectTeam?.(teamRef)}
                        className={cn(
                          "group hover:bg-zinc-800/45 transition-colors",
                          onSelectTeam && "cursor-pointer"
                        )}
                      >
                        <td className="py-2.5 pl-4 pr-2 relative">
                          {row.zone && (
                            <span
                              title={row.zone.label}
                              style={{ backgroundColor: row.zone.color }}
                              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full"
                            />
                          )}
                          <span className="font-mono text-xs font-semibold text-zinc-400 tabular-score">
                            {row.rank}
                          </span>
                        </td>

                        <td className="py-2.5 px-2">
                          <div className="flex items-center justify-between gap-2 min-w-[165px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <TeamLogo
                                src={row.logo}
                                alt={row.teamName}
                                fallbackText={row.abbreviation}
                                size="sm"
                              />
                              <span className="font-medium text-zinc-100 group-hover:text-emerald-300 transition-colors truncate max-w-[170px] sm:max-w-none">
                                {row.teamName}
                              </span>
                            </div>

                            {onToggleFavoriteTeam && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleFavoriteTeam(teamRef);
                                }}
                                title={
                                  isFav
                                    ? "Retirer des équipes favorites"
                                    : "Ajouter aux équipes favorites"
                                }
                                aria-label={
                                  isFav
                                    ? `Retirer ${row.teamName} des favoris`
                                    : `Suivre ${row.teamName}`
                                }
                                className={cn(
                                  "p-1 rounded-lg transition-all shrink-0",
                                  isFav
                                    ? "text-rose-400 opacity-100"
                                    : "text-zinc-600 opacity-0 group-hover:opacity-100 hover:text-zinc-200"
                                )}
                              >
                                <Heart
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    isFav && "fill-rose-400"
                                  )}
                                />
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-2.5 text-center font-mono text-xs text-zinc-300 tabular-score">
                          {row.played}
                        </td>
                        <td className="py-2.5 px-2.5 text-center font-mono text-xs text-zinc-300 tabular-score">
                          {row.wins}
                        </td>
                        <td className="py-2.5 px-2.5 text-center font-mono text-xs text-zinc-400 tabular-score">
                          {row.draws}
                        </td>
                        <td className="py-2.5 px-2.5 text-center font-mono text-xs text-zinc-400 tabular-score">
                          {row.losses}
                        </td>
                        <td className="py-2.5 px-2.5 text-center font-mono text-xs text-zinc-500 tabular-score hidden sm:table-cell">
                          {row.goalsFor}:{row.goalsAgainst}
                        </td>
                        <td
                          className={cn(
                            "py-2.5 px-2.5 text-center font-mono text-xs font-medium tabular-score",
                            row.goalDiff > 0 && "text-emerald-400",
                            row.goalDiff < 0 && "text-rose-400",
                            row.goalDiff === 0 && "text-zinc-500"
                          )}
                        >
                          {row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}
                        </td>
                        <td className="py-2.5 pl-2.5 pr-5 text-right font-mono text-sm font-bold text-white tabular-score">
                          {row.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {legendItems.length > 0 && (
              <div className="px-5 py-3 border-t border-zinc-800/70 bg-zinc-950/40 flex flex-wrap items-center gap-x-5 gap-y-2">
                {legendItems.map((zone) => (
                  <div
                    key={zone.label}
                    className="flex items-center gap-2 text-xs text-zinc-400"
                  >
                    <span
                      style={{ backgroundColor: zone.color }}
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                    />
                    <span>{zone.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
