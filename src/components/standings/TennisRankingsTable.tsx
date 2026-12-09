"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, Search } from "lucide-react";
import { TennisRankingRow } from "@/types/sports";
import { cn, formatNumberFR } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface TennisRankingsTableProps {
  rankings: TennisRankingRow[];
  seasonName?: string;
}

export function TennisRankingsTable({
  rankings,
  seasonName,
}: TennisRankingsTableProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rankings;
    return rankings.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.countryName.toLowerCase().includes(q) ||
        r.countryCode.toLowerCase().includes(q) ||
        String(r.rank) === q
    );
  }, [rankings, query]);

  if (rankings.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-400">
        Classement mondial indisponible pour le moment.
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Header + instant search */}
      <div className="px-5 py-3.5 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">
            {seasonName ?? "Classement Mondial — Top 100"}
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            {filtered.length} joueur{filtered.length > 1 ? "s" : ""} affiché
            {filtered.length > 1 ? "s" : ""}
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher joueur ou pays..."
            className="w-full rounded-xl bg-zinc-950/70 border border-zinc-800 pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800/80 text-[11px] font-medium uppercase tracking-wider text-zinc-500 bg-zinc-950/40">
              <th className="py-3 pl-5 pr-2 w-14">Rang</th>
              <th className="py-3 px-2 w-16 text-center">Évol.</th>
              <th className="py-3 px-2">Joueur / Joueuse</th>
              <th className="py-3 px-2">Pays</th>
              <th className="py-3 px-2 text-center hidden sm:table-cell">Âge</th>
              <th className="py-3 pl-2 pr-5 text-right">Points</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50 text-sm">
            {filtered.map((row) => {
              const isTop3 = row.rank <= 3;

              return (
                <tr
                  key={row.athleteId}
                  className="hover:bg-zinc-800/35 transition-colors"
                >
                  <td className="py-2.5 pl-5 pr-2">
                    <span
                      className={cn(
                        "inline-flex items-center justify-center min-w-[1.75rem] h-6 rounded-md font-mono text-xs font-bold tabular-score",
                        row.rank === 1 &&
                          "bg-amber-400/20 text-amber-300 border border-amber-400/35",
                        row.rank === 2 &&
                          "bg-zinc-300/15 text-zinc-200 border border-zinc-400/30",
                        row.rank === 3 &&
                          "bg-orange-500/15 text-orange-300 border border-orange-500/30",
                        !isTop3 && "text-zinc-400"
                      )}
                    >
                      {row.rank}
                    </span>
                  </td>

                  <td className="py-2.5 px-2 text-center">
                    {row.trend === "up" ? (
                      <span className="inline-flex items-center gap-0.5 font-mono text-xs font-medium text-emerald-400 tabular-score">
                        <ArrowUpRight className="h-3.5 w-3.5" />+{row.movement}
                      </span>
                    ) : row.trend === "down" ? (
                      <span className="inline-flex items-center gap-0.5 font-mono text-xs font-medium text-rose-400 tabular-score">
                        <ArrowDownRight className="h-3.5 w-3.5" />
                        {row.movement}
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-zinc-600">
                        <Minus className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-3 min-w-[170px]">
                      <TeamLogo
                        src={row.headshotUrl}
                        alt={row.name}
                        fallbackText={row.name.slice(0, 2)}
                        size="md"
                        rounded="full"
                        className="bg-zinc-800/80 border border-zinc-700/60"
                      />
                      <span className="font-medium text-zinc-100 truncate">
                        {row.name}
                      </span>
                    </div>
                  </td>

                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-2">
                      <TeamLogo
                        src={row.flagUrl}
                        alt={row.countryName || row.countryCode}
                        fallbackText={row.countryCode || "INT"}
                        size="xs"
                        rounded="full"
                      />
                      <span className="font-mono text-xs text-zinc-300">
                        {row.countryCode || row.countryName}
                      </span>
                    </div>
                  </td>

                  <td className="py-2.5 px-2 text-center font-mono text-xs text-zinc-400 tabular-score hidden sm:table-cell">
                    {row.age ?? "–"}
                  </td>

                  <td className="py-2.5 pl-2 pr-5 text-right font-mono text-sm font-bold text-white tabular-score">
                    {formatNumberFR(row.points)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
