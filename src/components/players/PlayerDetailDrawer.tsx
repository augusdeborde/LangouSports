"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  ExternalLink,
  History,
  RefreshCw,
  Trophy,
  X,
} from "lucide-react";
import { MatchOutcome, SearchPlayerResult } from "@/types/sports";
import { cn, formatLocalFullDate } from "@/lib/utils";
import { usePlayerDetail } from "@/hooks/useTeamData";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface PlayerDetailDrawerProps {
  player: SearchPlayerResult | null;
  onClose: () => void;
}

function OutcomeBadge({ outcome }: { outcome: MatchOutcome }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center h-6 w-6 rounded-lg font-mono text-xs font-bold shrink-0",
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

export function PlayerDetailDrawer({
  player,
  onClose,
}: PlayerDetailDrawerProps) {
  const { data, isLoading, isError, error, refetch } = usePlayerDetail(player);

  useEffect(() => {
    if (!player) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [player, onClose]);

  const sportLabel =
    player?.sport === "soccer"
      ? "Football"
      : player?.sport === "basketball"
        ? "NBA"
        : "Tennis";

  return (
    <AnimatePresence>
      {player && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            aria-label={`Fiche joueur ${player.name}`}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#0B0B0E] border-l border-zinc-800/90 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-zinc-800/80 bg-[radial-gradient(ellipse_80%_90%_at_20%_0%,rgba(56,189,248,0.14),transparent)] shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <TeamLogo
                    src={data?.headshotUrl ?? player.headshotUrl}
                    alt={player.name}
                    fallbackText={player.name.slice(0, 2)}
                    size="lg"
                    rounded="full"
                    className="h-14 w-14 bg-zinc-900 border border-zinc-700/80"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white truncate">
                        {data?.name ?? player.name}
                      </h2>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700/70">
                        {sportLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-400">
                      {data?.flagUrl && (
                        <TeamLogo
                          src={data.flagUrl}
                          alt={data.countryName ?? ""}
                          fallbackText="INT"
                          size="xs"
                          rounded="full"
                        />
                      )}
                      {(data?.subtitle ?? player.subtitle) && (
                        <span className="text-zinc-300 font-medium">
                          {data?.subtitle ?? player.subtitle}
                        </span>
                      )}
                      {data?.worldRank && (
                        <span className="inline-flex items-center gap-1 font-mono text-amber-300">
                          <Trophy className="h-3 w-3" />#{data.worldRank} mondial
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer la fiche joueur"
                  className="p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="glass-card rounded-xl p-4 h-20 animate-pulse"
                      />
                    ))}
                  </div>
                  <div className="glass-card rounded-2xl p-5 h-48 animate-pulse" />
                </div>
              ) : isError || !data ? (
                <div className="glass-card rounded-2xl p-8 text-center space-y-3 border-rose-500/30">
                  <AlertTriangle className="h-8 w-8 text-rose-400 mx-auto" />
                  <p className="text-sm font-semibold text-zinc-100">
                    Impossible de charger les stats de {player.name}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {error instanceof Error
                      ? error.message
                      : "Erreur ESPN."}
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3.5 py-2 text-xs font-medium text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Réessayer
                  </button>
                </div>
              ) : (
                <>
                  {/* Season / Career Stats Splits */}
                  {data.statSplits.length > 0 ? (
                    <div className="space-y-5">
                      {data.statSplits.map((split) => (
                        <section key={split.title} className="space-y-2.5">
                          <h3 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
                            {split.title}
                          </h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {split.items.map((item) => (
                              <div
                                key={item.label}
                                className="glass-card rounded-xl p-3"
                              >
                                <p className="text-[11px] text-zinc-400">
                                  {item.label}
                                </p>
                                <p className="font-mono text-lg font-bold text-white tabular-score mt-0.5">
                                  {item.value}
                                </p>
                              </div>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className="glass-panel rounded-xl p-5 text-xs text-zinc-400">
                      Aucune statistique détaillée disponible pour cette saison.
                    </div>
                  )}

                  {/* Recent Games */}
                  {data.recentGames.length > 0 && (
                    <section className="space-y-2.5">
                      <h3 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        <History className="h-3.5 w-3.5 text-sky-400" />
                        Derniers matchs ({data.recentGames.length})
                      </h3>
                      <div className="glass-card rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
                        {data.recentGames.map((g) => (
                          <div
                            key={g.id}
                            className="px-4 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <OutcomeBadge outcome={g.outcome} />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-zinc-100 truncate">
                                  <span className="text-zinc-500 mr-1">
                                    {g.atVs}
                                  </span>
                                  {g.opponentName}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {formatLocalFullDate(g.date)}
                                  {g.leagueName ? ` • ${g.leagueName}` : ""}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="font-mono text-sm font-bold text-white tabular-score block">
                                {g.score}
                              </span>
                              {g.statSummary && (
                                <span className="font-mono text-[10px] text-emerald-400 tabular-score">
                                  {g.statSummary}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {data.webUrl && (
                    <a
                      href={data.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-emerald-400 transition-colors"
                    >
                      <span>Voir la fiche complète sur ESPN</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
