"use client";

import { motion } from "framer-motion";
import { Check, CircleDot } from "lucide-react";
import { UnifiedMatch } from "@/types/sports";
import { cn, formatLocalTime } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface TennisMatchCardProps {
  match: UnifiedMatch;
  index: number;
  flashingKeys: Set<string>;
}

export function TennisMatchCard({
  match,
  index,
  flashingKeys,
}: TennisMatchCardProps) {
  const isLive = match.state === "live";
  const isFinished = match.state === "finished";
  const isUpcoming = match.state === "upcoming";

  const [p1, p2] = match.competitors;
  const maxSets = Math.max(p1.setScores?.length ?? 0, p2.setScores?.length ?? 0);
  const localTime = formatLocalTime(match.startTime);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.03, 0.22),
      }}
      whileHover={{ y: -2 }}
      className={cn(
        "glass-card rounded-2xl p-4 transition-all duration-200 hover:border-zinc-700/90 hover:bg-zinc-900/80",
        isLive &&
          "border-amber-400/35 shadow-[0_0_24px_-12px_rgba(250,204,21,0.45)]"
      )}
    >
      {/* Match header: Round + Status + Court */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/35 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-amber-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
              </span>
              {match.statusLabel}
            </span>
          ) : isFinished ? (
            <span className="inline-flex items-center rounded-full bg-zinc-800/80 border border-zinc-700/60 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
              {match.statusLabel}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-zinc-800/70 border border-zinc-700/60 px-2 py-0.5 text-[11px] font-mono text-zinc-200 tabular-score">
              {localTime}
            </span>
          )}

          {match.round && (
            <span className="truncate text-[11px] font-medium text-zinc-300">
              {match.round}
            </span>
          )}
        </div>

        {match.court && (
          <span className="text-[11px] text-zinc-500 truncate max-w-[120px] shrink-0">
            {match.court}
          </span>
        )}
      </div>

      {/* Set headers if match has started */}
      {maxSets > 0 && (
        <div className="flex items-center justify-end gap-1 mb-1.5 pr-1">
          {Array.from({ length: maxSets }).map((_, sIdx) => (
            <span
              key={sIdx}
              className="w-6 text-center font-mono text-[10px] uppercase text-zinc-500"
            >
              S{sIdx + 1}
            </span>
          ))}
          <span className="w-7 text-center font-mono text-[10px] uppercase text-zinc-400 border-l border-zinc-800 pl-1.5">
            Sets
          </span>
        </div>
      )}

      {/* Players rows */}
      <div className="space-y-2">
        {[p1, p2].map((player) => {
          const isFlashing = flashingKeys.has(`${match.id}:${player.id}`);
          const isLoser = isFinished && !player.winner;

          return (
            <div
              key={player.id}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition-colors",
                player.winner && isFinished && "bg-emerald-500/[0.06]",
                isFlashing && "animate-score-flash"
              )}
            >
              {/* Player info */}
              <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                <TeamLogo
                  src={player.flagUrl}
                  alt={player.flagAlt ?? player.name}
                  fallbackText={player.abbreviation}
                  size="sm"
                  rounded="full"
                />

                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  {player.seed !== undefined && (
                    <span className="font-mono text-[10px] font-semibold text-zinc-400 bg-zinc-800/90 px-1.5 py-0.5 rounded tabular-score shrink-0">
                      {player.seed}
                    </span>
                  )}
                  <span
                    className={cn(
                      "truncate text-sm font-medium tracking-tight",
                      player.winner && isFinished
                        ? "text-white font-semibold"
                        : isLoser
                          ? "text-zinc-400"
                          : "text-zinc-100"
                    )}
                  >
                    {player.name}
                  </span>

                  {player.isServing && isLive && (
                    <span
                      title="Au service"
                      className="inline-flex items-center text-lime-300 shrink-0"
                    >
                      <CircleDot className="h-3.5 w-3.5 animate-pulse" />
                    </span>
                  )}

                  {player.winner && isFinished && (
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  )}
                </div>
              </div>

              {/* Set-by-set scores + total sets */}
              {!isUpcoming && maxSets > 0 ? (
                <div className="flex items-center gap-1 shrink-0">
                  {Array.from({ length: maxSets }).map((_, sIdx) => {
                    const set = player.setScores?.[sIdx];
                    if (!set) {
                      return (
                        <span
                          key={sIdx}
                          className="w-6 text-center font-mono text-xs text-zinc-600"
                        >
                          –
                        </span>
                      );
                    }
                    return (
                      <span
                        key={sIdx}
                        className={cn(
                          "w-6 text-center font-mono text-sm tabular-score",
                          set.won
                            ? "text-zinc-100 font-semibold"
                            : "text-zinc-500"
                        )}
                      >
                        {set.games}
                        {set.tiebreak !== undefined && (
                          <sup className="text-[9px] text-zinc-400 ml-0.5">
                            {set.tiebreak}
                          </sup>
                        )}
                      </span>
                    );
                  })}

                  <span
                    className={cn(
                      "w-7 text-center font-mono text-sm font-bold tabular-score border-l border-zinc-800 pl-1.5",
                      player.winner
                        ? "text-emerald-400"
                        : isLive
                          ? "text-amber-300"
                          : "text-zinc-400"
                    )}
                  >
                    {player.score}
                  </span>
                </div>
              ) : (
                <span className="font-mono text-xs text-zinc-600 pr-1">–</span>
              )}
            </div>
          );
        })}
      </div>
    </motion.article>
  );
}
