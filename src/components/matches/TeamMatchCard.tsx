"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Eye, Heart, MapPin } from "lucide-react";
import { AppSettings } from "@/types/settings";
import { TeamRef, UnifiedMatch } from "@/types/sports";
import { cn, formatLocalShortDate, formatLocalTime } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { ScoreFlashValue } from "@/components/matches/ScoreFlashValue";

interface TeamMatchCardProps {
  match: UnifiedMatch;
  index: number;
  flashingKeys: Set<string>;
  showLeagueBadge?: boolean;
  onSelectMatch?: (match: UnifiedMatch) => void;
  onSelectTeam?: (team: TeamRef) => void;
  isFavoriteTeam?: (leagueId: string, teamId: string) => boolean;
  settings?: AppSettings;
}

function FormDots({ form }: { form?: string }) {
  if (!form) return null;
  const chars = form.slice(-5).split("");
  return (
    <div className="flex items-center gap-1 mt-0.5" title={`Forme récente : ${form}`}>
      {chars.map((c, idx) => (
        <span
          key={idx}
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            c === "W" && "bg-emerald-400",
            c === "D" && "bg-zinc-500",
            c === "L" && "bg-rose-500/85"
          )}
        />
      ))}
    </div>
  );
}

export function TeamMatchCard({
  match,
  index,
  flashingKeys,
  showLeagueBadge = false,
  onSelectMatch,
  onSelectTeam,
  isFavoriteTeam,
  settings,
}: TeamMatchCardProps) {
  const [spoilerRevealed, setSpoilerRevealed] = useState(false);

  const isLive = match.state === "live";
  const isFinished = match.state === "finished";
  const isUpcoming = match.state === "upcoming";
  const isNba = match.sport === "basketball";

  const isCompact = settings?.density === "compact";
  const hideSpoiler = Boolean(settings?.antiSpoiler && isFinished && !spoilerRevealed);
  const showForm = settings?.showFormDots ?? true;
  const showDetailsFooter = settings?.showMatchDetailsFooter ?? true;

  const localTime = formatLocalTime(match.startTime, settings?.timeFormat ?? "24h");
  const localDate = formatLocalShortDate(match.startTime);

  const [compA, compB] = match.competitors;
  const hasQuarterScores =
    isNba &&
    !isUpcoming &&
    !hideSpoiler &&
    Boolean(compA.quarterScores?.length || compB.quarterScores?.length);
  const maxQuarters = Math.max(
    compA.quarterScores?.length ?? 0,
    compB.quarterScores?.length ?? 0
  );

  const canOpenMatch =
    Boolean(onSelectMatch) &&
    (match.sport === "soccer" || match.sport === "basketball");

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.035, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2 }}
      onClick={() => {
        if (canOpenMatch && onSelectMatch) onSelectMatch(match);
      }}
      role={canOpenMatch ? "button" : undefined}
      tabIndex={canOpenMatch ? 0 : undefined}
      onKeyDown={
        canOpenMatch
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectMatch?.(match);
              }
            }
          : undefined
      }
      className={cn(
        "group relative glass-card rounded-2xl transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/80",
        isCompact ? "p-3" : "p-4",
        canOpenMatch && "cursor-pointer",
        isLive &&
          "border-emerald-500/35 shadow-[0_0_25px_-12px_rgba(16,185,129,0.45)]"
      )}
    >
      {/* Top status bar */}
      <div
        className={cn(
          "flex items-center justify-between gap-2",
          isCompact ? "mb-2.5" : "mb-3.5"
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-emerald-300 tabular-score">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              {match.statusLabel}
            </span>
          ) : isFinished ? (
            <span className="inline-flex items-center rounded-full bg-zinc-800/80 border border-zinc-700/60 px-2.5 py-0.5 text-[11px] font-medium text-zinc-400">
              {match.statusLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800/70 border border-zinc-700/60 px-2.5 py-0.5 text-[11px] font-mono font-medium text-zinc-200 tabular-score">
              {localTime}
            </span>
          )}

          {showLeagueBadge && (
            <span className="truncate text-[11px] font-medium text-zinc-400">
              {match.leagueShortName}
            </span>
          )}
        </div>

        <span className="text-[11px] text-zinc-500 capitalize shrink-0">
          {localDate}
        </span>
      </div>

      {/* Competitors rows */}
      <div className="space-y-2.5">
        {[compA, compB].map((comp, idx) => {
          const opponent = idx === 0 ? compB : compA;
          const isLeading =
            !isUpcoming && comp.numericScore > opponent.numericScore;
          const isLosing =
            isFinished && comp.numericScore < opponent.numericScore;
          const isFlashing = flashingKeys.has(`${match.id}:${comp.id}`);

          const isFav = isFavoriteTeam?.(match.leagueId, comp.id) ?? false;
          const canOpenTeam =
            Boolean(onSelectTeam) &&
            (match.sport === "soccer" || match.sport === "basketball");

          const teamPayload: TeamRef | null =
            match.sport === "soccer" || match.sport === "basketball"
              ? {
                  sport: match.sport,
                  leagueId: match.leagueId,
                  teamId: comp.id,
                  name: comp.name,
                  shortName: comp.shortName,
                  abbreviation: comp.abbreviation,
                  logo: comp.logo,
                }
              : null;

          return (
            <div
              key={comp.id}
              className="flex items-center justify-between gap-3"
            >
              <button
                type="button"
                disabled={!canOpenTeam}
                onClick={(e) => {
                  e.stopPropagation();
                  if (teamPayload && onSelectTeam) onSelectTeam(teamPayload);
                }}
                title={
                  canOpenTeam
                    ? `Voir les stats, derniers matchs et compo de ${comp.name}`
                    : undefined
                }
                className={cn(
                  "flex items-center gap-3 min-w-0 text-left rounded-xl -mx-1.5 px-1.5 py-0.5 transition-colors",
                  canOpenTeam &&
                    "cursor-pointer hover:bg-zinc-800/60 group/team"
                )}
              >
                <TeamLogo
                  src={comp.logo}
                  alt={comp.name}
                  fallbackText={comp.abbreviation}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "truncate text-sm font-semibold tracking-tight transition-colors",
                        isLosing ? "text-zinc-400" : "text-zinc-100",
                        canOpenTeam && "group-hover/team:text-emerald-300"
                      )}
                    >
                      {comp.shortName}
                    </span>
                    {isFav && (
                      <Heart className="h-3 w-3 text-rose-400 fill-rose-400 shrink-0" />
                    )}
                    {isNba && comp.homeAway === "home" && (
                      <span className="text-[9px] uppercase tracking-wider font-mono text-zinc-500 bg-zinc-800/70 px-1 py-0.2 rounded">
                        DOM
                      </span>
                    )}
                  </div>
                  {isNba && comp.record ? (
                    <span className="block font-mono text-[11px] text-zinc-500 tabular-score">
                      {comp.record}
                    </span>
                  ) : showForm ? (
                    <FormDots form={comp.form} />
                  ) : null}
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                {hasQuarterScores && comp.quarterScores && (
                  <div className="hidden sm:flex items-center gap-1.5 mr-1">
                    {Array.from({ length: maxQuarters }).map((_, qIdx) => (
                      <span
                        key={qIdx}
                        className="w-6 text-center font-mono text-[11px] text-zinc-500 tabular-score"
                      >
                        {comp.quarterScores?.[qIdx] ?? "-"}
                      </span>
                    ))}
                  </div>
                )}

                {isUpcoming ? (
                  <span className="font-mono text-sm text-zinc-600 w-8 text-center">
                    –
                  </span>
                ) : hideSpoiler ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSpoilerRevealed(true);
                    }}
                    title="Cliquer pour révéler le score"
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-800/80 border border-zinc-700/70 px-2 py-0.5 font-mono text-xs text-zinc-400 hover:text-zinc-100 hover:border-zinc-600 transition-colors"
                  >
                    <Eye className="h-3 w-3" />
                    •••
                  </button>
                ) : (
                  <ScoreFlashValue
                    value={comp.score}
                    isFlashing={isFlashing}
                    isWinner={!hideSpoiler && (comp.winner || isLeading)}
                    isLive={isLive}
                    muted={isLosing}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Soccer Goal Scorers (when available) */}
      {showDetailsFooter &&
        !hideSpoiler &&
        match.goals &&
        match.goals.length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-zinc-800/70 flex flex-wrap gap-x-3 gap-y-1">
            {match.goals.slice(0, 6).map((goal, gIdx) => (
              <span
                key={`${goal.player}-${goal.minute}-${gIdx}`}
                className="text-[11px] text-zinc-400 flex items-center gap-1"
              >
                <span className="font-mono text-emerald-400/90 tabular-score">
                  {goal.minute}
                </span>
                <span className="truncate max-w-[130px]">{goal.player}</span>
                {goal.isPenalty && (
                  <span className="text-[10px] text-zinc-500">(P)</span>
                )}
                {goal.isOwnGoal && (
                  <span className="text-[10px] text-rose-400/80">(CSC)</span>
                )}
              </span>
            ))}
          </div>
        )}

      {/* Footer: venue/note + Stats & H2H hint */}
      {(showDetailsFooter && (match.venue || match.note)) || canOpenMatch ? (
        <div
          className={cn(
            "border-t border-zinc-800/60 flex items-center justify-between gap-2 text-[11px] text-zinc-500",
            isCompact ? "mt-2 pt-2" : "mt-3 pt-2.5"
          )}
        >
          {showDetailsFooter && match.venue ? (
            <span className="inline-flex items-center gap-1 truncate min-w-0">
              <MapPin className="h-3 w-3 shrink-0 text-zinc-600" />
              <span className="truncate">
                {match.venue}
                {match.city ? `, ${match.city}` : ""}
              </span>
            </span>
          ) : showDetailsFooter && match.note ? (
            <span className="truncate min-w-0">{match.note}</span>
          ) : (
            <span />
          )}

          {canOpenMatch && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-500 group-hover:text-emerald-400 transition-colors shrink-0">
              Stats &amp; H2H
              <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          )}
        </div>
      ) : null}
    </motion.article>
  );
}
