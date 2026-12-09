"use client";

import { motion } from "framer-motion";
import { Calendar, ChevronRight, Heart, Sparkles, X } from "lucide-react";
import { FavoriteTeamSnapshot, MatchOutcome, TeamRef } from "@/types/sports";
import { cn, formatLocalShortDate, formatLocalTime } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface FavoriteTeamsStripProps {
  favoriteTeams: TeamRef[];
  snapshots: FavoriteTeamSnapshot[];
  isLoading: boolean;
  onSelectTeam: (team: TeamRef) => void;
  onRemoveTeam: (leagueId: string, teamId: string) => void;
}

function OutcomeBadge({ outcome }: { outcome: MatchOutcome }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center h-5 w-5 rounded-md font-mono text-[10px] font-bold",
        outcome === "W" &&
          "bg-emerald-500/20 text-emerald-300 border border-emerald-500/35",
        outcome === "D" &&
          "bg-zinc-700/50 text-zinc-300 border border-zinc-600/50",
        outcome === "L" &&
          "bg-rose-500/20 text-rose-300 border border-rose-500/35"
      )}
    >
      {outcome === "W" ? "V" : outcome === "D" ? "N" : "D"}
    </span>
  );
}

export function FavoriteTeamsStrip({
  favoriteTeams,
  snapshots,
  isLoading,
  onSelectTeam,
  onRemoveTeam,
}: FavoriteTeamsStripProps) {
  if (favoriteTeams.length === 0) {
    return (
      <section className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
            <Heart className="h-4 w-4 text-rose-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Mes Équipes Favorites
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Cliquez sur n&apos;importe quel club ou franchise NBA (dans un
              match ou un classement) pour voir ses stats, derniers matchs et
              compos, puis épinglez-le ici.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1 shrink-0 self-start sm:self-auto">
          <Sparkles className="h-3 w-3" />
          Astuce : cliquez sur un club
        </span>
      </section>
    );
  }

  return (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-rose-400 fill-rose-400" />
          <h3 className="text-base font-bold text-zinc-100">
            Mes Équipes Favorites
          </h3>
          <span className="font-mono text-xs text-zinc-500 tabular-score">
            ({favoriteTeams.length})
          </span>
        </div>
        <span className="text-xs text-zinc-500 hidden sm:inline">
          Cliquez sur une équipe pour ouvrir ses stats & compos
        </span>
      </div>

      {isLoading && snapshots.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {favoriteTeams.map((t) => (
            <div
              key={`${t.leagueId}:${t.teamId}`}
              className="glass-card rounded-2xl p-4 h-36 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-zinc-800/80" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-32 rounded bg-zinc-800/80" />
                  <div className="h-3 w-24 rounded bg-zinc-800/60" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {favoriteTeams.map((team, idx) => {
            const snap = snapshots.find(
              (s) =>
                s.team.leagueId === team.leagueId &&
                s.team.teamId === team.teamId
            );
            const displayTeam = snap?.team ?? team;
            const live = snap?.liveMatch;
            const last = snap?.lastMatch;
            const next = snap?.nextMatch;

            return (
              <motion.div
                key={`${team.leagueId}:${team.teamId}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.2) }}
                whileHover={{ y: -2 }}
                onClick={() => onSelectTeam(displayTeam)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectTeam(displayTeam);
                  }
                }}
                className={cn(
                  "group relative glass-card rounded-2xl p-4 cursor-pointer transition-all hover:border-zinc-700/90 hover:bg-zinc-900/80 overflow-hidden",
                  live &&
                    "border-emerald-500/40 shadow-[0_0_24px_-12px_rgba(16,185,129,0.5)]"
                )}
              >
                {/* Remove favorite button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTeam(team.leagueId, team.teamId);
                  }}
                  title="Retirer des équipes favorites"
                  aria-label={`Retirer ${displayTeam.name} des favoris`}
                  className="absolute right-2.5 top-2.5 z-10 p-1 rounded-lg text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-zinc-100 hover:bg-zinc-800/80 transition-all"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {/* Header */}
                <div className="flex items-center gap-3 pr-6">
                  <TeamLogo
                    src={displayTeam.logo}
                    alt={displayTeam.name}
                    fallbackText={displayTeam.abbreviation}
                    size="lg"
                    className="p-1 rounded-xl bg-zinc-950/60 border border-zinc-800/80"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-bold text-white truncate group-hover:text-emerald-300 transition-colors">
                        {displayTeam.name}
                      </h4>
                      <ChevronRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                    <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                      {snap?.standingSummary ??
                        snap?.recordSummary ??
                        snap?.leagueName ??
                        team.leagueId}
                    </p>
                  </div>
                </div>

                {/* Form strip */}
                {snap && snap.form.length > 0 && (
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-500">
                      {snap.recordSummary ?? "Forme récente"}
                    </span>
                    <div className="flex items-center gap-1">
                      {snap.form.map((o, fIdx) => (
                        <OutcomeBadge key={fIdx} outcome={o} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Live OR Last + Next match strip */}
                <div className="mt-3 pt-2.5 border-t border-zinc-800/70 space-y-1.5 text-xs">
                  {live ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-emerald-300 font-mono font-semibold text-[11px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        LIVE {live.statusLabel}
                      </span>
                      <span className="font-mono font-bold text-white tabular-score">
                        {live.teamScore} - {live.opponentScore}{" "}
                        <span className="font-sans font-normal text-zinc-400">
                          vs {live.opponent.shortName}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <>
                      {last && (
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-zinc-500 truncate">
                            Dernier : {last.isHome ? "vs" : "@"} {last.opponent.shortName}
                          </span>
                          <span className="font-mono font-semibold text-zinc-200 tabular-score shrink-0">
                            {last.teamScore}-{last.opponentScore}
                          </span>
                        </div>
                      )}
                      {next && (
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 text-zinc-300 truncate">
                            <Calendar className="h-3 w-3 text-zinc-500 shrink-0" />
                            <span>
                              Prochain : {next.isHome ? "vs" : "@"} {next.opponent.shortName}
                            </span>
                          </span>
                          <span className="font-mono text-zinc-400 tabular-score shrink-0">
                            {formatLocalShortDate(next.date)} {formatLocalTime(next.date)}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
