"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { NbaConferenceStandings, TeamRef } from "@/types/sports";
import { cn } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface NbaStandingsTableProps {
  leagueId: string;
  conferences: NbaConferenceStandings[];
  seasonName?: string;
  onSelectTeam?: (team: TeamRef) => void;
  isFavoriteTeam?: (leagueId: string, teamId: string) => boolean;
  onToggleFavoriteTeam?: (team: TeamRef) => void;
}

export function NbaStandingsTable({
  leagueId,
  conferences,
  seasonName,
  onSelectTeam,
  isFavoriteTeam,
  onToggleFavoriteTeam,
}: NbaStandingsTableProps) {
  const [selectedConf, setSelectedConf] = useState<"all" | "east" | "west">(
    "all"
  );

  if (conferences.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-400">
        Classement NBA indisponible pour le moment.
      </div>
    );
  }

  const visibleConferences =
    selectedConf === "all"
      ? conferences
      : conferences.filter((c) => c.id === selectedConf);

  return (
    <div className="space-y-5">
      {/* Conference selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-900/80 border border-zinc-800">
          {(
            [
              { id: "all", label: "Est & Ouest" },
              { id: "east", label: "Conférence Est" },
              { id: "west", label: "Conférence Ouest" },
            ] as const
          ).map((item) => {
            const active = selectedConf === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedConf(item.id)}
                className={cn(
                  "relative px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors",
                  active ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nbaConfTab"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-zinc-800 border border-zinc-700/80"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Playoffs (1–6)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Play-In (7–10)
          </span>
        </div>
      </div>

      <div
        className={cn(
          "grid gap-5",
          selectedConf === "all" ? "grid-cols-1 2xl:grid-cols-2" : "grid-cols-1"
        )}
      >
        {visibleConferences.map((conf) => (
          <div
            key={conf.id}
            className="glass-card rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">
                {conf.name}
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
                    <th className="py-3 pl-4 pr-2 w-10">#</th>
                    <th className="py-3 px-2">Franchise</th>
                    <th className="py-3 px-2 text-center">V</th>
                    <th className="py-3 px-2 text-center">D</th>
                    <th className="py-3 px-2 text-center">%V</th>
                    <th className="py-3 px-2 text-center">GB</th>
                    <th className="py-3 px-2 text-center hidden sm:table-cell">
                      Diff
                    </th>
                    <th className="py-3 px-2 text-center hidden md:table-cell">
                      L10
                    </th>
                    <th className="py-3 pl-2 pr-4 text-right">Série</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50 text-sm">
                  {conf.rows.map((row) => {
                    const isWinStreak = row.streak.startsWith("W");
                    const isLossStreak = row.streak.startsWith("L");
                    const diffPositive = row.pointDiff.startsWith("+");
                    const diffNegative = row.pointDiff.startsWith("-");

                    const teamRef: TeamRef = {
                      sport: "basketball",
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
                          onSelectTeam && "cursor-pointer",
                          row.rank === 6 && "border-b border-zinc-700/80",
                          row.rank === 10 && "border-b border-zinc-700/80"
                        )}
                      >
                        <td className="py-2.5 pl-4 pr-2 relative">
                          {row.zone !== "eliminated" && (
                            <span
                              className={cn(
                                "absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full",
                                row.zone === "playoffs"
                                  ? "bg-emerald-500"
                                  : "bg-amber-400"
                              )}
                            />
                          )}
                          <span className="font-mono text-xs font-semibold text-zinc-400 tabular-score">
                            {row.rank}
                          </span>
                        </td>

                        <td className="py-2.5 px-2">
                          <div className="flex items-center justify-between gap-2 min-w-[155px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <TeamLogo
                                src={row.logo}
                                alt={row.teamName}
                                fallbackText={row.abbreviation}
                                size="sm"
                              />
                              <span className="font-medium text-zinc-100 group-hover:text-emerald-300 transition-colors truncate">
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

                        <td className="py-2.5 px-2 text-center font-mono text-xs font-semibold text-zinc-100 tabular-score">
                          {row.wins}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-xs text-zinc-400 tabular-score">
                          {row.losses}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-xs font-semibold text-zinc-200 tabular-score">
                          {row.winPct}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-xs text-zinc-400 tabular-score">
                          {row.gamesBehind}
                        </td>
                        <td
                          className={cn(
                            "py-2.5 px-2 text-center font-mono text-xs tabular-score hidden sm:table-cell",
                            diffPositive && "text-emerald-400",
                            diffNegative && "text-rose-400",
                            !diffPositive && !diffNegative && "text-zinc-400"
                          )}
                        >
                          {row.pointDiff}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-xs text-zinc-400 tabular-score hidden md:table-cell">
                          {row.lastTen}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 text-right">
                          <span
                            className={cn(
                              "inline-flex items-center justify-center rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-score",
                              isWinStreak &&
                                "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25",
                              isLossStreak &&
                                "bg-rose-500/15 text-rose-300 border border-rose-500/25",
                              !isWinStreak &&
                                !isLossStreak &&
                                "bg-zinc-800 text-zinc-400"
                            )}
                          >
                            {row.streak}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
