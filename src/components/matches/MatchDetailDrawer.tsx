"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  MapPin,
  RefreshCw,
  Swords,
  TrendingUp,
  X,
} from "lucide-react";
import {
  MatchOutcome,
  TeamRef,
  UnifiedMatch,
} from "@/types/sports";
import {
  cn,
  formatLocalFullDate,
  formatLocalShortDate,
  formatLocalTime,
} from "@/lib/utils";
import { useMatchDetail } from "@/hooks/useTeamData";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface MatchDetailDrawerProps {
  match: UnifiedMatch | null;
  onClose: () => void;
  onSelectTeam: (team: TeamRef) => void;
}

function OutcomeBadge({ outcome }: { outcome: MatchOutcome }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center h-5 w-5 rounded-md font-mono text-[10px] font-bold shrink-0",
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

export function MatchDetailDrawer({
  match,
  onClose,
  onSelectTeam,
}: MatchDetailDrawerProps) {
  const { data, isLoading, isError, error, refetch } = useMatchDetail(match);

  useEffect(() => {
    if (!match) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [match, onClose]);

  const compA = match?.competitors[0];
  const compB = match?.competitors[1];

  const handleOpenTeam = (team: TeamRef) => {
    onClose();
    onSelectTeam(team);
  };

  return (
    <AnimatePresence>
      {match && compA && compB && (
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
            aria-label={`Détails du match ${compA.shortName} vs ${compB.shortName}`}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-[#0B0B0E] border-l border-zinc-800/90 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header Scoreboard */}
            <div className="px-5 sm:px-6 pt-5 pb-5 border-b border-zinc-800/80 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.12),transparent)] shrink-0">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-full px-3 py-1">
                    {match.leagueName}
                  </span>
                  {match.state === "live" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                      {match.statusLabel}
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-zinc-400 capitalize">
                      {formatLocalShortDate(match.startTime)} •{" "}
                      {formatLocalTime(match.startTime)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer la fiche match"
                  className="p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Dual Team Banner */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
                {/* Team A */}
                <button
                  type="button"
                  onClick={() =>
                    handleOpenTeam({
                      sport:
                        match.sport === "basketball" ? "basketball" : "soccer",
                      leagueId: match.leagueId,
                      teamId: compA.id,
                      name: compA.name,
                      shortName: compA.shortName,
                      abbreviation: compA.abbreviation,
                      logo: compA.logo,
                    })
                  }
                  className="group flex flex-col items-center text-center p-2.5 rounded-2xl hover:bg-zinc-800/45 transition-colors"
                >
                  <TeamLogo
                    src={compA.logo}
                    alt={compA.name}
                    fallbackText={compA.abbreviation}
                    size="lg"
                    className="h-12 w-12 sm:h-14 sm:w-14"
                  />
                  <span className="mt-2 text-sm font-bold text-zinc-100 group-hover:text-emerald-300 transition-colors line-clamp-1">
                    {compA.shortName}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 mt-0.5">
                    {data?.teamA.rank ? `#${data.teamA.rank} • ` : ""}
                    {compA.record ?? (compA.homeAway === "home" ? "Domicile" : "Extérieur")}
                  </span>
                </button>

                {/* Center Score / VS */}
                <div className="flex flex-col items-center justify-center px-2">
                  {match.state === "upcoming" ? (
                    <span className="font-mono text-lg font-bold text-zinc-500">
                      VS
                    </span>
                  ) : (
                    <div className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-score tracking-tight">
                      {compA.score}{" "}
                      <span className="text-zinc-600 mx-0.5">-</span>{" "}
                      {compB.score}
                    </div>
                  )}
                  <span className="text-[11px] text-zinc-500 mt-1">
                    {match.statusDetail}
                  </span>
                </div>

                {/* Team B */}
                <button
                  type="button"
                  onClick={() =>
                    handleOpenTeam({
                      sport:
                        match.sport === "basketball" ? "basketball" : "soccer",
                      leagueId: match.leagueId,
                      teamId: compB.id,
                      name: compB.name,
                      shortName: compB.shortName,
                      abbreviation: compB.abbreviation,
                      logo: compB.logo,
                    })
                  }
                  className="group flex flex-col items-center text-center p-2.5 rounded-2xl hover:bg-zinc-800/45 transition-colors"
                >
                  <TeamLogo
                    src={compB.logo}
                    alt={compB.name}
                    fallbackText={compB.abbreviation}
                    size="lg"
                    className="h-12 w-12 sm:h-14 sm:w-14"
                  />
                  <span className="mt-2 text-sm font-bold text-zinc-100 group-hover:text-emerald-300 transition-colors line-clamp-1">
                    {compB.shortName}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 mt-0.5">
                    {data?.teamB.rank ? `#${data.teamB.rank} • ` : ""}
                    {compB.record ?? (compB.homeAway === "home" ? "Domicile" : "Extérieur")}
                  </span>
                </button>
              </div>

              {match.venue && (
                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
                  <MapPin className="h-3 w-3" />
                  <span>
                    {match.venue}
                    {match.city ? `, ${match.city}` : ""}
                  </span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="glass-card rounded-2xl p-5 h-64 animate-pulse" />
                  <div className="glass-card rounded-2xl p-5 h-52 animate-pulse" />
                </div>
              ) : isError || !data ? (
                <div className="glass-card rounded-2xl p-8 text-center space-y-3 border-rose-500/30">
                  <AlertTriangle className="h-8 w-8 text-rose-400 mx-auto" />
                  <h3 className="text-sm font-semibold text-zinc-100">
                    Impossible de charger les statistiques du match
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {error instanceof Error
                      ? error.message
                      : "Erreur lors du chargement des données ESPN."}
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
                  {/* ================= 1. SEASON STATS COMPARISON ================= */}
                  <section className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
                        Statistiques de la saison
                      </h3>
                      <span className="text-[11px] text-zinc-500">
                        {data.teamA.abbreviation} vs {data.teamB.abbreviation}
                      </span>
                    </div>

                    {data.comparisonStats.length === 0 ? (
                      <div className="glass-panel rounded-xl p-4 text-xs text-zinc-400">
                        Statistiques comparatives indisponibles pour cette
                        rencontre.
                      </div>
                    ) : (
                      <div className="glass-card rounded-2xl divide-y divide-zinc-800/60 overflow-hidden">
                        {data.comparisonStats.map((stat) => {
                          const aNum = stat.teamANumeric;
                          const bNum = stat.teamBNumeric;
                          const hasNums =
                            aNum !== undefined &&
                            bNum !== undefined &&
                            aNum !== bNum;

                          let aBetter = false;
                          let bBetter = false;
                          if (hasNums) {
                            if (stat.higherIsBetter === false) {
                              aBetter = aNum < bNum;
                              bBetter = bNum < aNum;
                            } else {
                              aBetter = aNum > bNum;
                              bBetter = bNum > aNum;
                            }
                          }

                          return (
                            <div
                              key={stat.label}
                              className="px-4 py-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3"
                            >
                              <span
                                className={cn(
                                  "font-mono text-sm tabular-score text-left",
                                  aBetter
                                    ? "font-bold text-emerald-400"
                                    : "font-medium text-zinc-200"
                                )}
                              >
                                {stat.teamAValue}
                              </span>

                              <span className="text-xs font-medium text-zinc-400 text-center px-2">
                                {stat.label}
                              </span>

                              <span
                                className={cn(
                                  "font-mono text-sm tabular-score text-right",
                                  bBetter
                                    ? "font-bold text-emerald-400"
                                    : "font-medium text-zinc-200"
                                )}
                              >
                                {stat.teamBValue}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* ================= 2. RECENT HEAD-TO-HEAD CONFRONTATIONS ================= */}
                  <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        <Swords className="h-3.5 w-3.5 text-amber-400" />
                        Récentes confrontations
                      </h3>

                      {data.h2hSummary.totalPlayed > 0 && (
                        <div className="inline-flex items-center gap-2 rounded-full bg-zinc-900 border border-zinc-800 px-3 py-1 text-[11px] font-mono tabular-score">
                          <span className="text-emerald-300 font-semibold">
                            {data.teamA.abbreviation} {data.h2hSummary.teamAWins}V
                          </span>
                          {data.sport === "soccer" && (
                            <span className="text-zinc-400">
                              {data.h2hSummary.draws}N
                            </span>
                          )}
                          <span className="text-sky-300 font-semibold">
                            {data.teamB.abbreviation} {data.h2hSummary.teamBWins}V
                          </span>
                        </div>
                      )}
                    </div>

                    {data.headToHeadMatches.length === 0 ? (
                      <div className="glass-panel rounded-2xl p-4 space-y-3">
                        <p className="text-xs text-zinc-400">
                          Aucune confrontation directe récente enregistrée dans
                          cette compétition.
                        </p>
                        {data.upcomingSeriesMatches.length > 0 && (
                          <div className="pt-2 border-t border-zinc-800/70 space-y-2">
                            <p className="text-[11px] font-medium text-zinc-500 flex items-center gap-1.5">
                              <Calendar className="h-3 w-3" />
                              Prochaines confrontations prévues cette saison :
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {data.upcomingSeriesMatches.map((up) => (
                                <span
                                  key={up.id}
                                  className="rounded-lg bg-zinc-950/70 border border-zinc-800 px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                                >
                                  {up.awayTeam.abbreviation} @{" "}
                                  {up.homeTeam.abbreviation} •{" "}
                                  {formatLocalFullDate(up.date)}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="glass-card rounded-2xl divide-y divide-zinc-800/60 overflow-hidden">
                        {data.headToHeadMatches.map((h2h) => (
                          <div
                            key={h2h.id}
                            className="px-4 py-3 flex items-center justify-between gap-3"
                          >
                            <span className="font-mono text-[11px] text-zinc-500 w-24 sm:w-28 shrink-0">
                              {formatLocalFullDate(h2h.date)}
                            </span>

                            <div className="flex-1 min-w-0 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
                              <div className="flex items-center justify-end gap-2 min-w-0">
                                <span
                                  className={cn(
                                    "truncate text-right",
                                    h2h.homeTeam.winner
                                      ? "font-semibold text-white"
                                      : "text-zinc-400"
                                  )}
                                >
                                  {h2h.homeTeam.name}
                                </span>
                                <TeamLogo
                                  src={h2h.homeTeam.logo}
                                  alt={h2h.homeTeam.name}
                                  fallbackText={h2h.homeTeam.abbreviation}
                                  size="xs"
                                />
                              </div>

                              <span className="font-mono text-xs font-bold text-white bg-zinc-800/90 border border-zinc-700/70 rounded-lg px-2 py-0.5 tabular-score">
                                {h2h.homeTeam.score ?? "0"} -{" "}
                                {h2h.awayTeam.score ?? "0"}
                              </span>

                              <div className="flex items-center gap-2 min-w-0">
                                <TeamLogo
                                  src={h2h.awayTeam.logo}
                                  alt={h2h.awayTeam.name}
                                  fallbackText={h2h.awayTeam.abbreviation}
                                  size="xs"
                                />
                                <span
                                  className={cn(
                                    "truncate",
                                    h2h.awayTeam.winner
                                      ? "font-semibold text-white"
                                      : "text-zinc-400"
                                  )}
                                >
                                  {h2h.awayTeam.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* ================= 3. RECENT FORM (LAST 5 GAMES EACH) ================= */}
                  {(data.teamARecentGames.length > 0 ||
                    data.teamBRecentGames.length > 0) && (
                    <section className="space-y-3">
                      <h3 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        <TrendingUp className="h-3.5 w-3.5 text-sky-400" />
                        5 derniers matchs de chaque équipe
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {[
                          {
                            team: data.teamA,
                            games: data.teamARecentGames,
                          },
                          {
                            team: data.teamB,
                            games: data.teamBRecentGames,
                          },
                        ].map((block) => (
                          <div
                            key={block.team.teamId}
                            className="glass-card rounded-2xl overflow-hidden"
                          >
                            <div className="px-3.5 py-2.5 border-b border-zinc-800/80 flex items-center gap-2 bg-zinc-950/40">
                              <TeamLogo
                                src={block.team.logo}
                                alt={block.team.name}
                                fallbackText={block.team.abbreviation}
                                size="xs"
                              />
                              <span className="text-xs font-semibold text-zinc-200 truncate">
                                {block.team.shortName}
                              </span>
                            </div>

                            <div className="divide-y divide-zinc-800/50">
                              {block.games.length === 0 ? (
                                <p className="p-3 text-xs text-zinc-500">
                                  Aucun match récent.
                                </p>
                              ) : (
                                block.games.map((g) => (
                                  <div
                                    key={g.id}
                                    className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <OutcomeBadge outcome={g.outcome} />
                                      <span className="truncate text-zinc-300">
                                        <span className="text-zinc-500 mr-1">
                                          {g.atVs}
                                        </span>
                                        {g.opponentName}
                                      </span>
                                    </div>
                                    <span className="font-mono text-[11px] font-semibold text-zinc-200 tabular-score shrink-0">
                                      {g.score}
                                    </span>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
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
