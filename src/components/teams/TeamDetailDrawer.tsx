"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Heart,
  History,
  MapPin,
  RefreshCw,
  Shield,
  Users,
  X,
} from "lucide-react";
import {
  MatchOutcome,
  RosterPlayer,
  RosterPositionGroup,
  TeamRef,
} from "@/types/sports";
import { cn, formatLocalShortDate, formatLocalTime } from "@/lib/utils";
import { useTeamDetail } from "@/hooks/useTeamData";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface TeamDetailDrawerProps {
  team: TeamRef | null;
  onClose: () => void;
  onSelectTeam: (next: TeamRef) => void;
  isFavorite: boolean;
  onToggleFavorite: (team: TeamRef) => void;
}

type DrawerTab = "stats" | "matches" | "lineup";

const POSITION_GROUP_LABELS: Record<RosterPositionGroup, string> = {
  GK: "Gardiens",
  DEF: "Défenseurs",
  MID: "Milieux de terrain",
  FWD: "Attaquants",
  G: "Meneurs & Arrières",
  F: "Ailiers",
  C: "Pivots",
  OTHER: "Autres",
};

function OutcomePill({ outcome }: { outcome?: MatchOutcome }) {
  if (!outcome) return null;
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

export function TeamDetailDrawer({
  team,
  onClose,
  onSelectTeam,
  isFavorite,
  onToggleFavorite,
}: TeamDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>("stats");
  const { data, isLoading, isError, error, refetch } = useTeamDetail(team);

  // Close on Escape key
  useEffect(() => {
    if (!team) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [team, onClose]);

  const resolvedTeam: TeamRef | null = data
    ? {
        sport: data.sport,
        leagueId: data.leagueId,
        teamId: data.teamId,
        name: data.name,
        shortName: data.shortName,
        abbreviation: data.abbreviation,
        logo: data.logo ?? team?.logo,
        color: data.color ?? team?.color,
      }
    : team;

  // Group roster players by position group
  const groupedRoster = (data?.roster ?? []).reduce<
    Record<RosterPositionGroup, RosterPlayer[]>
  >(
    (acc, player) => {
      if (!acc[player.positionGroup]) {
        acc[player.positionGroup] = [];
      }
      acc[player.positionGroup].push(player);
      return acc;
    },
    {} as Record<RosterPositionGroup, RosterPlayer[]>
  );

  const rosterGroupOrder: RosterPositionGroup[] =
    resolvedTeam?.sport === "basketball"
      ? ["G", "F", "C", "OTHER"]
      : ["GK", "DEF", "MID", "FWD", "OTHER"];

  return (
    <AnimatePresence>
      {team && resolvedTeam && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            aria-label={`Fiche du club ${resolvedTeam.name}`}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-[#0B0B0E] border-l border-zinc-800/90 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header with subtle team accent glow */}
            <div
              className="relative px-5 sm:px-6 pt-5 pb-4 border-b border-zinc-800/80 shrink-0"
              style={
                resolvedTeam.color
                  ? {
                      backgroundImage: `radial-gradient(ellipse 80% 90% at 20% 0%, ${resolvedTeam.color}28, transparent 70%)`,
                    }
                  : undefined
              }
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <TeamLogo
                    src={resolvedTeam.logo}
                    alt={resolvedTeam.name}
                    fallbackText={resolvedTeam.abbreviation}
                    size="lg"
                    className="h-14 w-14 p-2 rounded-2xl bg-zinc-900/90 border border-zinc-700/70 shadow-lg"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white truncate">
                        {resolvedTeam.name}
                      </h2>
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-800/90 text-zinc-300 border border-zinc-700/70">
                        {resolvedTeam.abbreviation}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-zinc-400">
                      {data?.standingSummary && (
                        <span className="text-emerald-300 font-medium">
                          {data.standingSummary}
                        </span>
                      )}
                      {data?.recordSummary && (
                        <span className="font-mono text-zinc-300 tabular-score">
                          {data.recordSummary}
                        </span>
                      )}
                      {data?.venue && (
                        <span className="inline-flex items-center gap-1 text-zinc-500">
                          <MapPin className="h-3 w-3" />
                          {data.venue}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(resolvedTeam)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition-colors",
                      isFavorite
                        ? "bg-rose-500/15 border-rose-500/40 text-rose-300 hover:bg-rose-500/20"
                        : "bg-zinc-900/90 border-zinc-700/80 text-zinc-200 hover:bg-zinc-800"
                    )}
                  >
                    <Heart
                      className={cn(
                        "h-3.5 w-3.5",
                        isFavorite && "fill-rose-400 text-rose-400"
                      )}
                    />
                    <span className="hidden sm:inline">
                      {isFavorite ? "Favori" : "Suivre"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fermer la fiche club"
                    className="p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Navigation Tabs */}
              <div className="mt-4 inline-flex items-center p-1 rounded-xl bg-zinc-900/80 border border-zinc-800/90 w-full sm:w-auto">
                {(
                  [
                    { id: "stats", label: "Stats Saison", icon: BarChart3 },
                    { id: "matches", label: "Derniers Matchs", icon: History },
                    { id: "lineup", label: "Compo & Effectif", icon: Users },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                        active
                          ? "text-white"
                          : "text-zinc-400 hover:text-zinc-200"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="teamDrawerTab"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-lg bg-zinc-800 border border-zinc-700/80"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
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
                  <div className="glass-card rounded-2xl p-5 h-56 animate-pulse" />
                </div>
              ) : isError || !data ? (
                <div className="glass-card rounded-2xl p-8 text-center space-y-3 border-rose-500/30">
                  <AlertTriangle className="h-8 w-8 text-rose-400 mx-auto" />
                  <h3 className="text-sm font-semibold text-zinc-100">
                    Impossible de charger la fiche de {resolvedTeam.name}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {error instanceof Error
                      ? error.message
                      : "Erreur lors de la requête ESPN."}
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
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-6"
                  >
                    {/* ================= TAB 1: SEASON STATS ================= */}
                    {activeTab === "stats" && (
                      <>
                        {/* Recent Form Bar */}
                        {data.form.length > 0 && (
                          <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                Forme récente ({data.form.length} derniers)
                              </h3>
                              <p className="text-xs text-zinc-500 mt-0.5">
                                Du plus ancien au plus récent
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {data.form.map((o, idx) => (
                                <OutcomePill key={idx} outcome={o} />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Season KPI Grid */}
                        <div className="space-y-2.5">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Statistiques de la saison — {data.leagueName}
                          </h3>
                          {data.seasonStats.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {data.seasonStats.map((stat) => (
                                <div
                                  key={stat.label}
                                  className="glass-card rounded-xl p-3.5"
                                >
                                  <p className="text-[11px] font-medium text-zinc-400">
                                    {stat.label}
                                  </p>
                                  <p
                                    className={cn(
                                      "font-mono text-xl font-bold tabular-score mt-1",
                                      stat.tone === "positive" &&
                                        "text-emerald-400",
                                      stat.tone === "negative" &&
                                        "text-rose-400",
                                      (!stat.tone ||
                                        stat.tone === "neutral") &&
                                        "text-white"
                                    )}
                                  >
                                    {stat.value}
                                  </p>
                                  {stat.subtext && (
                                    <p className="text-[11px] text-zinc-500 mt-0.5">
                                      {stat.subtext}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="glass-panel rounded-xl p-5 text-xs text-zinc-400">
                              Statistiques détaillées non disponibles pour cette
                              compétition.
                            </div>
                          )}
                        </div>

                        {/* Next Upcoming Match Preview */}
                        {data.upcomingMatches[0] && (
                          <div className="glass-card rounded-2xl p-4 space-y-2.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-zinc-400">
                                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                                Prochain match
                              </span>
                              <span className="font-mono text-zinc-400 tabular-score">
                                {formatLocalShortDate(
                                  data.upcomingMatches[0].date
                                )}{" "}
                                •{" "}
                                {formatLocalTime(data.upcomingMatches[0].date)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-3 pt-1">
                              <div className="flex items-center gap-2.5">
                                <TeamLogo
                                  src={data.upcomingMatches[0].opponent.logo}
                                  alt={data.upcomingMatches[0].opponent.name}
                                  fallbackText={
                                    data.upcomingMatches[0].opponent
                                      .abbreviation
                                  }
                                  size="md"
                                />
                                <div>
                                  <p className="text-sm font-semibold text-white">
                                    {data.upcomingMatches[0].isHome
                                      ? "vs"
                                      : "@"}{" "}
                                    {data.upcomingMatches[0].opponent.name}
                                  </p>
                                  <p className="text-[11px] text-zinc-500">
                                    {data.upcomingMatches[0].venue ??
                                      data.upcomingMatches[0].competitionName}
                                  </p>
                                </div>
                              </div>
                              <span className="rounded-lg bg-zinc-800/80 border border-zinc-700/60 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                {data.upcomingMatches[0].isHome
                                  ? "Domicile"
                                  : "Extérieur"}
                              </span>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* ================= TAB 2: RECENT & UPCOMING MATCHES ================= */}
                    {activeTab === "matches" && (
                      <>
                        {/* Recent Matches */}
                        <div className="space-y-2.5">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Derniers matchs ({data.recentMatches.length})
                          </h3>
                          {data.recentMatches.length === 0 ? (
                            <div className="glass-panel rounded-xl p-5 text-xs text-zinc-400">
                              Aucun match récent enregistré dans cette
                              compétition.
                            </div>
                          ) : (
                            <div className="glass-card rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
                              {data.recentMatches.map((m) => (
                                <div
                                  key={m.id}
                                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-800/35 transition-colors"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <OutcomePill outcome={m.outcome} />
                                    <TeamLogo
                                      src={m.opponent.logo}
                                      alt={m.opponent.name}
                                      fallbackText={m.opponent.abbreviation}
                                      size="sm"
                                    />
                                    <div className="min-w-0">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onSelectTeam({
                                            sport: data.sport,
                                            leagueId: data.leagueId,
                                            teamId: m.opponent.id,
                                            name: m.opponent.name,
                                            shortName: m.opponent.shortName,
                                            abbreviation:
                                              m.opponent.abbreviation,
                                            logo: m.opponent.logo,
                                          })
                                        }
                                        className="text-sm font-medium text-zinc-100 hover:text-emerald-300 transition-colors truncate block text-left"
                                      >
                                        <span className="text-zinc-500 mr-1 font-normal">
                                          {m.isHome ? "vs" : "@"}
                                        </span>
                                        {m.opponent.name}
                                      </button>
                                      <p className="text-[11px] text-zinc-500">
                                        {formatLocalShortDate(m.date)} •{" "}
                                        {m.competitionName}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="font-mono text-sm font-bold text-white tabular-score">
                                      {m.teamScore} - {m.opponentScore}
                                    </span>
                                    {m.state === "live" && (
                                      <span className="block text-[10px] font-mono text-emerald-400">
                                        {m.statusLabel}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Upcoming Matches */}
                        {data.upcomingMatches.length > 0 && (
                          <div className="space-y-2.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                              Prochains matchs ({data.upcomingMatches.length})
                            </h3>
                            <div className="glass-card rounded-2xl divide-y divide-zinc-800/70 overflow-hidden">
                              {data.upcomingMatches.map((m) => (
                                <div
                                  key={m.id}
                                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-800/35 transition-colors"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="font-mono text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 shrink-0">
                                      {m.isHome ? "DOM" : "EXT"}
                                    </span>
                                    <TeamLogo
                                      src={m.opponent.logo}
                                      alt={m.opponent.name}
                                      fallbackText={m.opponent.abbreviation}
                                      size="sm"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onSelectTeam({
                                          sport: data.sport,
                                          leagueId: data.leagueId,
                                          teamId: m.opponent.id,
                                          name: m.opponent.name,
                                          shortName: m.opponent.shortName,
                                          abbreviation: m.opponent.abbreviation,
                                          logo: m.opponent.logo,
                                        })
                                      }
                                      className="text-sm font-medium text-zinc-100 hover:text-emerald-300 transition-colors truncate text-left"
                                    >
                                      {m.opponent.name}
                                    </button>
                                  </div>

                                  <div className="text-right font-mono text-xs text-zinc-400 tabular-score shrink-0">
                                    <span className="block text-zinc-200">
                                      {formatLocalTime(m.date)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 capitalize">
                                      {formatLocalShortDate(m.date)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* ================= TAB 3: LINEUP & FULL ROSTER ================= */}
                    {activeTab === "lineup" && (
                      <>
                        {/* Last Match Lineup */}
                        {data.lastLineup && (
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                  Dernière composition officielle
                                </h3>
                                <p className="text-xs text-zinc-500 mt-0.5">
                                  vs {data.lastLineup.opponentName} (
                                  {data.lastLineup.scoreLine}) •{" "}
                                  {formatLocalShortDate(
                                    data.lastLineup.matchDate
                                  )}
                                </p>
                              </div>
                              {data.lastLineup.formation && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                                  <Shield className="h-3.5 w-3.5" />
                                  {data.lastLineup.formation}
                                </span>
                              )}
                            </div>

                            {/* Starters */}
                            <div className="glass-card rounded-2xl overflow-hidden">
                              <div className="px-4 py-2.5 bg-emerald-500/[0.06] border-b border-zinc-800/80 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                                {data.sport === "basketball"
                                  ? `5 Majeur (${data.lastLineup.starters.length})`
                                  : `XI de départ (${data.lastLineup.starters.length})`}
                              </div>
                              <div className="divide-y divide-zinc-800/60">
                                {data.lastLineup.starters.map((player) => (
                                  <div
                                    key={player.id}
                                    className="px-4 py-2.5 flex items-center justify-between gap-3"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span className="font-mono text-xs font-bold text-zinc-400 w-6 text-center tabular-score shrink-0">
                                        {player.jersey ?? "–"}
                                      </span>
                                      {player.headshot && (
                                        <TeamLogo
                                          src={player.headshot}
                                          alt={player.name}
                                          fallbackText={player.name.slice(0, 2)}
                                          size="sm"
                                          rounded="full"
                                        />
                                      )}
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-sm font-medium text-zinc-100 truncate">
                                            {player.name}
                                          </span>
                                          {player.subbedOut && (
                                            <span
                                              title="Remplacé"
                                              className="inline-flex items-center text-rose-400"
                                            >
                                              <ArrowDownLeft className="h-3 w-3" />
                                            </span>
                                          )}
                                        </div>
                                        {player.position && (
                                          <span className="font-mono text-[10px] text-zinc-500">
                                            {player.position}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {player.stats && player.stats.length > 0 && (
                                      <div className="flex items-center gap-2 shrink-0">
                                        {player.stats.map((st, sIdx) => (
                                          <span
                                            key={sIdx}
                                            className="font-mono text-[11px] text-zinc-300 bg-zinc-800/80 px-1.5 py-0.5 rounded tabular-score"
                                          >
                                            {data.sport === "basketball" ? (
                                              <>
                                                <span className="text-zinc-500 mr-1">
                                                  {st.label}
                                                </span>
                                                {st.value}
                                              </>
                                            ) : (
                                              st.value
                                            )}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Substitutes / Bench */}
                            {data.lastLineup.substitutes.length > 0 && (
                              <div className="glass-card rounded-2xl overflow-hidden">
                                <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                  Remplaçants / Banc (
                                  {data.lastLineup.substitutes.length})
                                </div>
                                <div className="divide-y divide-zinc-800/50">
                                  {data.lastLineup.substitutes.map((player) => (
                                    <div
                                      key={player.id}
                                      className="px-4 py-2 flex items-center justify-between gap-3"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="font-mono text-xs text-zinc-500 w-6 text-center tabular-score shrink-0">
                                          {player.jersey ?? "–"}
                                        </span>
                                        <span className="text-xs font-medium text-zinc-300 truncate">
                                          {player.name}
                                        </span>
                                        {player.subbedIn && (
                                          <span
                                            title="Entré en jeu"
                                            className="inline-flex items-center text-emerald-400"
                                          >
                                            <ArrowUpRight className="h-3 w-3" />
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-2 shrink-0">
                                        {player.stats?.map((st, sIdx) => (
                                          <span
                                            key={sIdx}
                                            className="font-mono text-[10px] text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded tabular-score"
                                          >
                                            {data.sport === "basketball"
                                              ? `${st.label} ${st.value}`
                                              : st.value}
                                          </span>
                                        ))}
                                        {player.position && (
                                          <span className="font-mono text-[10px] text-zinc-500 w-7 text-right">
                                            {player.position}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Full Squad Roster */}
                        <div className="space-y-3">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Effectif complet ({data.roster.length} joueurs)
                          </h3>

                          {data.roster.length === 0 ? (
                            <div className="glass-panel rounded-xl p-5 text-xs text-zinc-400">
                              Effectif complet non disponible pour ce club.
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {rosterGroupOrder.map((groupKey) => {
                                const players = groupedRoster[groupKey];
                                if (!players || players.length === 0) {
                                  return null;
                                }

                                return (
                                  <div
                                    key={groupKey}
                                    className="glass-card rounded-2xl overflow-hidden"
                                  >
                                    <div className="px-4 py-2 bg-zinc-950/50 border-b border-zinc-800/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                                      <span>
                                        {POSITION_GROUP_LABELS[groupKey]}
                                      </span>
                                      <span className="font-mono text-zinc-500">
                                        {players.length}
                                      </span>
                                    </div>
                                    <div className="divide-y divide-zinc-800/50">
                                      {players.map((p) => (
                                        <div
                                          key={p.id}
                                          className="px-4 py-2.5 flex items-center justify-between gap-3"
                                        >
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="font-mono text-xs font-semibold text-zinc-500 w-6 text-center tabular-score shrink-0">
                                              {p.jersey ?? "–"}
                                            </span>
                                            {p.headshot ? (
                                              <TeamLogo
                                                src={p.headshot}
                                                alt={p.name}
                                                fallbackText={p.name.slice(
                                                  0,
                                                  2
                                                )}
                                                size="sm"
                                                rounded="full"
                                              />
                                            ) : p.flagUrl ? (
                                              <TeamLogo
                                                src={p.flagUrl}
                                                alt={p.citizenship ?? p.name}
                                                fallbackText={p.position}
                                                size="xs"
                                                rounded="full"
                                              />
                                            ) : null}
                                            <div className="min-w-0">
                                              <p className="text-sm font-medium text-zinc-100 truncate">
                                                {p.name}
                                              </p>
                                              <p className="text-[11px] text-zinc-500">
                                                {p.position}
                                                {p.age ? ` • ${p.age} ans` : ""}
                                                {p.height
                                                  ? ` • ${p.height}`
                                                  : ""}
                                              </p>
                                            </div>
                                          </div>

                                          {(p.appearances !== undefined ||
                                            p.goals !== undefined) && (
                                            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400 tabular-score shrink-0">
                                              {p.appearances !== undefined && (
                                                <span>{p.appearances} MJ</span>
                                              )}
                                              {p.goals !== undefined &&
                                                p.goals > 0 && (
                                                  <span className="text-emerald-400 font-semibold">
                                                    {p.goals}B
                                                  </span>
                                                )}
                                              {p.assists !== undefined &&
                                                p.assists > 0 && (
                                                  <span className="text-cyan-400">
                                                    {p.assists}P
                                                  </span>
                                                )}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
