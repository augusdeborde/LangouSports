"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Heart,
  Loader2,
  Search,
  Shield,
  Star,
  Trophy,
  User,
  X,
} from "lucide-react";
import { SearchPlayerResult, TeamRef } from "@/types/sports";
import { cn } from "@/lib/utils";
import { useGlobalSearch } from "@/hooks/useTeamData";
import { TeamLogo } from "@/components/ui/TeamLogo";

interface HomeSearchBarProps {
  onSelectLeague: (leagueId: string) => void;
  onSelectClub: (team: TeamRef) => void;
  onSelectPlayer: (player: SearchPlayerResult) => void;
  isFavoriteLeague: (leagueId: string) => boolean;
  onToggleFavoriteLeague: (leagueId: string) => void;
  isFavoriteTeam: (leagueId: string, teamId: string) => boolean;
  onToggleFavoriteTeam: (team: TeamRef) => void;
}

const SPORT_LABELS = {
  soccer: "Football",
  basketball: "NBA",
  tennis: "Tennis",
};

export function HomeSearchBar({
  onSelectLeague,
  onSelectClub,
  onSelectPlayer,
  isFavoriteLeague,
  onToggleFavoriteLeague,
  isFavoriteTeam,
  onToggleFavoriteTeam,
}: HomeSearchBarProps) {
  const [inputValue, setInputValue] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputValue);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const { data, isFetching } = useGlobalSearch(debouncedQuery);

  const trimmed = inputValue.trim();
  const hasAnyResults =
    Boolean(data) &&
    ((data?.leagues.length ?? 0) > 0 ||
      (data?.clubs.length ?? 0) > 0 ||
      (data?.players.length ?? 0) > 0);

  const showDropdown = isOpen && trimmed.length >= 1;

  const handleClear = () => {
    setInputValue("");
    setDebouncedQuery("");
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative z-30">
      <div className="relative flex items-center">
        <Search className="h-4 w-4 text-zinc-400 absolute left-4 pointer-events-none" />
        <input
          type="text"
          value={inputValue}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Rechercher un club, une ligue ou un joueur (PSG, Lakers, Mbappé, Sinner, Ligue 1...)"
          aria-label="Rechercher un club, une ligue ou un joueur"
          className="w-full rounded-2xl bg-zinc-900/75 backdrop-blur-md border border-zinc-800/90 pl-11 pr-11 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:bg-zinc-900/95 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-all"
        />

        <div className="absolute right-3 flex items-center gap-1.5">
          {isFetching && trimmed.length >= 2 && (
            <Loader2 className="h-4 w-4 text-emerald-400 animate-spin" />
          )}
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Effacer la recherche"
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#0F0F13]/95 backdrop-blur-xl border border-zinc-800 shadow-2xl max-h-[70vh] overflow-y-auto divide-y divide-zinc-800/70"
          >
            {isFetching && !hasAnyResults ? (
              <div className="p-6 text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                <span>Recherche en cours sur ESPN...</span>
              </div>
            ) : !hasAnyResults ? (
              <div className="p-6 text-center text-xs text-zinc-400">
                {trimmed.length < 2
                  ? "Tapez au moins 2 caractères pour rechercher des clubs et joueurs."
                  : `Aucun club, ligue ou joueur trouvé pour « ${trimmed} ».`}
              </div>
            ) : (
              <>
                {/* 1. LIGUES */}
                {data && data.leagues.length > 0 && (
                  <div className="p-2.5">
                    <div className="px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      <Trophy className="h-3 w-3 text-amber-400" />
                      <span>Ligues &amp; Compétitions</span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {data.leagues.map((league) => {
                        const pinned = isFavoriteLeague(league.id);
                        return (
                          <div
                            key={league.id}
                            className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 hover:bg-zinc-800/60 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectLeague(league.id);
                                setIsOpen(false);
                              }}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left"
                            >
                              <TeamLogo
                                src={league.logoUrl}
                                alt={league.name}
                                fallbackText={league.badgeText}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-zinc-100 truncate">
                                  {league.name}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {SPORT_LABELS[league.sport]} • {league.country}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => onToggleFavoriteLeague(league.id)}
                                title={
                                  pinned
                                    ? "Retirer des favoris"
                                    : "Épingler cette ligue"
                                }
                                className={cn(
                                  "p-1.5 rounded-lg transition-colors",
                                  pinned
                                    ? "text-amber-400"
                                    : "text-zinc-500 hover:text-zinc-200"
                                )}
                              >
                                <Star
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    pinned && "fill-amber-400"
                                  )}
                                />
                              </button>
                              <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. CLUBS & FRANCHISES */}
                {data && data.clubs.length > 0 && (
                  <div className="p-2.5">
                    <div className="px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      <Shield className="h-3 w-3 text-emerald-400" />
                      <span>Clubs &amp; Franchises</span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {data.clubs.map((item) => {
                        const fav = isFavoriteTeam(
                          item.team.leagueId,
                          item.team.teamId
                        );
                        return (
                          <div
                            key={`${item.team.leagueId}:${item.team.teamId}`}
                            className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 hover:bg-zinc-800/60 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectClub(item.team);
                                setIsOpen(false);
                              }}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left"
                            >
                              <TeamLogo
                                src={item.team.logo}
                                alt={item.team.name}
                                fallbackText={item.team.abbreviation}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-zinc-100 truncate">
                                  {item.team.name}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {SPORT_LABELS[item.team.sport]} •{" "}
                                  {item.leagueName}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => onToggleFavoriteTeam(item.team)}
                                title={
                                  fav
                                    ? "Retirer des équipes favorites"
                                    : "Ajouter aux équipes favorites"
                                }
                                className={cn(
                                  "p-1.5 rounded-lg transition-colors",
                                  fav
                                    ? "text-rose-400"
                                    : "text-zinc-500 hover:text-zinc-200"
                                )}
                              >
                                <Heart
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    fav && "fill-rose-400"
                                  )}
                                />
                              </button>
                              <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. JOUEURS & JOUEUSES */}
                {data && data.players.length > 0 && (
                  <div className="p-2.5">
                    <div className="px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      <User className="h-3 w-3 text-sky-400" />
                      <span>Joueurs &amp; Joueuses</span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {data.players.map((player) => (
                        <button
                          key={`${player.sport}:${player.athleteId}`}
                          type="button"
                          onClick={() => {
                            onSelectPlayer(player);
                            setIsOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 hover:bg-zinc-800/60 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <TeamLogo
                              src={player.headshotUrl}
                              alt={player.name}
                              fallbackText={player.name.slice(0, 2)}
                              size="sm"
                              rounded="full"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-zinc-100 truncate">
                                {player.name}
                              </p>
                              <p className="text-[11px] text-zinc-500 truncate">
                                {SPORT_LABELS[player.sport]}
                                {player.subtitle ? ` • ${player.subtitle}` : ""}
                                {player.description &&
                                player.description !== player.subtitle
                                  ? ` (${player.description})`
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-zinc-600 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
