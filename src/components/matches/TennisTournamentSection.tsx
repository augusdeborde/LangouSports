"use client";

import { useState } from "react";
import { Award, Calendar, MapPin, Sparkles } from "lucide-react";
import { MatchState, TennisTournament } from "@/types/sports";
import { cn, formatTournamentDates } from "@/lib/utils";
import { TennisMatchCard } from "@/components/matches/TennisMatchCard";

interface TennisTournamentSectionProps {
  tournaments: TennisTournament[];
  flashingKeys: Set<string>;
  stateFilter: "all" | MatchState;
}

export function TennisTournamentSection({
  tournaments,
  flashingKeys,
  stateFilter,
}: TennisTournamentSectionProps) {
  const [selectedGroupingByTournament, setSelectedGroupingByTournament] =
    useState<Record<string, string>>({});

  if (tournaments.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center">
        <Sparkles className="h-8 w-8 text-zinc-600 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-zinc-200">
          Aucun tournoi actif pour cette date
        </h3>
        <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
          Les circuits ATP et WTA sont en intersaison ou entre deux tournois à
          cette date. Consultez le classement mondial Top 100 ou naviguez vers
          une autre journée.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {tournaments.map((tournament) => {
        const activeSlug =
          selectedGroupingByTournament[tournament.id] ??
          tournament.groupings[0]?.slug ??
          "";

        const activeGrouping =
          tournament.groupings.find((g) => g.slug === activeSlug) ??
          tournament.groupings[0];

        const filteredMatches = (activeGrouping?.matches ?? []).filter((m) =>
          stateFilter === "all" ? true : m.state === stateFilter
        );

        return (
          <section
            key={tournament.id}
            className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4"
          >
            {/* Tournament Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-800/80">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {tournament.isMajor && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      <Award className="h-3 w-3" />
                      Grand Chelem
                    </span>
                  )}
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-zinc-50">
                    {tournament.name}
                  </h3>
                  {tournament.liveMatches > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {tournament.liveMatches} en cours
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                  {tournament.venue && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                      {tournament.venue}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                    {formatTournamentDates(
                      tournament.startDate,
                      tournament.endDate
                    )}
                  </span>
                </div>
              </div>

              {/* Grouping pills (Singles / Doubles) */}
              {tournament.groupings.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {tournament.groupings.map((grp) => {
                    const isActive = grp.slug === activeGrouping?.slug;
                    return (
                      <button
                        key={grp.slug}
                        type="button"
                        onClick={() =>
                          setSelectedGroupingByTournament((prev) => ({
                            ...prev,
                            [tournament.id]: grp.slug,
                          }))
                        }
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-medium transition-colors border",
                          isActive
                            ? "bg-zinc-800 border-zinc-700 text-zinc-50"
                            : "bg-zinc-900/50 border-zinc-800/80 text-zinc-400 hover:text-zinc-200"
                        )}
                      >
                        {grp.name}
                        <span className="ml-1.5 font-mono text-[11px] text-zinc-500">
                          {grp.matches.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Empty groupings case (between rounds / draw not published yet) */}
            {tournament.groupings.length === 0 ? (
              <div className="rounded-xl bg-zinc-950/60 border border-zinc-800/60 p-6 text-center text-sm text-zinc-400">
                Le tableau des matchs de ce tournoi n&apos;est pas encore publié
                ou aucun match n&apos;est programmé pour le moment.
              </div>
            ) : filteredMatches.length === 0 ? (
              <div className="rounded-xl bg-zinc-950/60 border border-zinc-800/60 p-6 text-center text-sm text-zinc-400">
                Aucun match ne correspond à ce filtre dans{" "}
                <span className="text-zinc-200 font-medium">
                  {activeGrouping?.name}
                </span>
                .
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
                {filteredMatches.map((match, idx) => (
                  <TennisMatchCard
                    key={match.id}
                    match={match}
                    index={idx}
                    flashingKeys={flashingKeys}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
