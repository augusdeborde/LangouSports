"use client";

import { motion } from "framer-motion";
import {
  CalendarDays,
  EyeOff,
  ListOrdered,
  Radio,
  RefreshCw,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { LeagueConfig, ViewTab } from "@/types/sports";
import { cn } from "@/lib/utils";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface TopBarProps {
  isFavoritesMode: boolean;
  league: LeagueConfig | null;
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  isPinned: boolean;
  onToggleFavorite?: () => void;
  elapsedSeconds: number;
  isFetching: boolean;
  onManualRefresh: () => void;
  liveCount: number;
  antiSpoiler?: boolean;
  refreshIntervalSec?: number;
  onOpenSettings: () => void;
}

export function TopBar({
  isFavoritesMode,
  league,
  activeTab,
  onTabChange,
  isPinned,
  onToggleFavorite,
  elapsedSeconds,
  isFetching,
  onManualRefresh,
  liveCount,
  antiSpoiler = false,
  refreshIntervalSec = 30,
  onOpenSettings,
}: TopBarProps) {
  const tabs: Array<{ id: ViewTab; label: string; icon: typeof Radio }> =
    isFavoritesMode
      ? [
          { id: "results", label: "En Direct & Résultats", icon: Radio },
          { id: "schedule", label: "Calendrier", icon: CalendarDays },
        ]
      : [
          { id: "results", label: "En Direct & Résultats", icon: Radio },
          { id: "schedule", label: "Calendrier", icon: CalendarDays },
          {
            id: "standings",
            label: league?.sport === "tennis" ? "Classement Top 100" : "Classement",
            icon: ListOrdered,
          },
        ];

  return (
    <div className="space-y-4">
      {/* Title Row + Live Refresh Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {isFavoritesMode ? (
            <div className="h-11 w-11 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
            </div>
          ) : league ? (
            <TeamLogo
              src={league.logoUrl}
              alt={league.name}
              fallbackText={league.badgeText}
              size="lg"
              className="p-1.5 rounded-2xl bg-zinc-900/90 border border-zinc-800"
            />
          ) : null}

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
                {isFavoritesMode ? "Mes Favoris" : league?.name ?? "Sports"}
              </h2>

              {!isFavoritesMode && league && onToggleFavorite && (
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  title={
                    isPinned ? "Retirer des favoris" : "Épingler aux favoris"
                  }
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-colors",
                    isPinned
                      ? "bg-amber-500/15 border-amber-500/35 text-amber-300"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                  )}
                >
                  <Star
                    className={cn("h-3 w-3", isPinned && "fill-amber-400")}
                  />
                  {isPinned ? "Épinglé" : "Épingler"}
                </button>
              )}

              {liveCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-emerald-300 tabular-score">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  {liveCount} LIVE
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5 truncate">
              {isFavoritesMode
                ? "Vue agrégée en temps réel de toutes vos compétitions épinglées"
                : league
                  ? `${league.country} • Données officielles ESPN en temps réel`
                  : ""}
            </p>
          </div>
        </div>

        {/* Live status, manual refresh & options button */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
          {antiSpoiler && (
            <button
              type="button"
              onClick={onOpenSettings}
              title="Mode Anti-Spoiler actif (cliquer pour modifier)"
              className="glass-panel rounded-full px-2.5 py-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-300 border-amber-500/30 hover:border-amber-500/50 transition-colors"
            >
              <EyeOff className="h-3 w-3" />
              <span>Sans spoiler</span>
            </button>
          )}

          <div className="glass-panel rounded-full px-3 py-1.5 flex items-center gap-2 text-xs text-zinc-300">
            <span className="relative flex h-2 w-2">
              {refreshIntervalSec > 0 && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
              )}
              <span
                className={cn(
                  "relative inline-flex rounded-full h-2 w-2",
                  refreshIntervalSec > 0 ? "bg-emerald-500" : "bg-zinc-500"
                )}
              />
            </span>
            <span className="font-medium text-zinc-200">
              {refreshIntervalSec > 0 ? "En direct" : "Manuel"}
            </span>
            <span className="text-zinc-600">•</span>
            <span className="font-mono text-[11px] text-zinc-400 tabular-score">
              Actualisé il y a {elapsedSeconds}s
            </span>
          </div>

          <button
            type="button"
            onClick={onManualRefresh}
            disabled={isFetching}
            title="Rafraîchir maintenant"
            aria-label="Rafraîchir les données maintenant"
            className="glass-panel h-8 w-8 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isFetching && "animate-spin text-emerald-400")}
            />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Options & Personnalisation"
            aria-label="Ouvrir le menu Options et Personnalisation"
            className="glass-panel h-8 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200 hover:text-white hover:border-zinc-600 transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 accent-text" />
            <span className="hidden sm:inline">Options</span>
          </button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="inline-flex items-center p-1 rounded-2xl bg-zinc-900/75 border border-zinc-800/90 backdrop-blur-md max-w-full overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap",
                active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {active && (
                <motion.span
                  layoutId="activeViewTab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-zinc-800 border border-zinc-700/80 shadow-sm"
                />
              )}
              <Icon
                className={cn(
                  "relative z-10 h-3.5 w-3.5",
                  active && tab.id === "results" && "text-emerald-400"
                )}
              />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
