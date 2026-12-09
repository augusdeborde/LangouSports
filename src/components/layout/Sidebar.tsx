"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CircleDot,
  Download,
  Dribbble,
  Heart,
  Menu,
  SlidersHorizontal,
  Star,
  Trophy,
  User,
  X,
} from "lucide-react";
import { LEAGUES, SPORT_META, getLeaguesBySport } from "@/config/leagues";
import { KnownProfile, ProfileSyncStatus } from "@/hooks/useUserProfile";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { LeagueConfig, SportType, TeamRef } from "@/types/sports";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { SidebarProfileCard } from "@/components/layout/ProfileSwitcher";

export type NavSelection = "favorites" | string;

interface SidebarProps {
  selected: NavSelection;
  onSelect: (selection: NavSelection) => void;
  favorites: string[];
  onToggleFavorite: (leagueId: string) => void;
  favoriteTeams: TeamRef[];
  onSelectTeam: (team: TeamRef) => void;
  activeProfile: KnownProfile | null;
  syncStatus: ProfileSyncStatus;
  onOpenProfileModal: () => void;
  onSignOut: () => void;
  onOpenSettings: () => void;
}

const SPORT_ORDER: SportType[] = ["soccer", "basketball", "tennis"];

function SportIcon({ sport, className }: { sport: SportType; className?: string }) {
  if (sport === "soccer") return <Trophy className={className} />;
  if (sport === "basketball") return <Dribbble className={className} />;
  return <CircleDot className={className} />;
}

function LeagueNavItem({
  league,
  isSelected,
  isPinned,
  onSelect,
  onToggleFavorite,
  layoutPrefix,
}: {
  league: LeagueConfig;
  isSelected: boolean;
  isPinned: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
  layoutPrefix: string;
}) {
  return (
    <div className="relative group flex items-center">
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          "relative flex-1 flex items-center gap-2.5 pl-2.5 pr-9 py-2 rounded-xl text-left transition-colors",
          isSelected
            ? "text-zinc-50"
            : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
        )}
      >
        {isSelected && (
          <motion.span
            layoutId={`${layoutPrefix}-active-nav`}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="absolute inset-0 rounded-xl bg-zinc-800/90 border border-zinc-700/80 shadow-sm"
          />
        )}

        <span className="relative z-10 flex items-center justify-center">
          <TeamLogo
            src={league.logoUrl}
            alt={league.name}
            fallbackText={league.badgeText}
            size="sm"
            className="bg-zinc-900/90"
          />
        </span>

        <div className="relative z-10 min-w-0 flex-1">
          <p className="text-[13px] font-medium truncate leading-tight">
            {league.shortName}
          </p>
          <p className="text-[10px] text-zinc-500 truncate mt-0.5">
            {league.country}
          </p>
        </div>
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        title={isPinned ? "Retirer des favoris" : "Épingler aux favoris"}
        aria-label={
          isPinned
            ? `Retirer ${league.name} des favoris`
            : `Épingler ${league.name} aux favoris`
        }
        className={cn(
          "absolute right-1.5 z-20 p-1.5 rounded-lg transition-all",
          isPinned
            ? "text-amber-400 hover:text-amber-300"
            : "text-zinc-600 opacity-60 group-hover:opacity-100 hover:text-zinc-300"
        )}
      >
        <Star
          className={cn("h-3.5 w-3.5", isPinned && "fill-amber-400")}
        />
      </button>
    </div>
  );
}

function SidebarContent({
  selected,
  onSelect,
  favorites,
  onToggleFavorite,
  favoriteTeams,
  onSelectTeam,
  activeProfile,
  syncStatus,
  onOpenProfileModal,
  onSignOut,
  onOpenSettings,
  canInstall,
  onInstallApp,
  layoutPrefix,
}: SidebarProps & {
  canInstall: boolean;
  onInstallApp: () => void;
  layoutPrefix: string;
}) {
  const isFavoritesSelected = selected === "favorites";

  return (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="px-4 py-5 border-b border-zinc-800/80 flex items-center gap-3">
        <BrandLogo size="md" />
        <div>
          <h1 className="text-base font-bold tracking-tight text-white leading-none">
            Pulse<span className="text-emerald-400">Sports</span>
          </h1>
          <p className="text-[11px] text-zinc-500 mt-1">
            Direct Multi-Sports • ESPN
          </p>
        </div>
      </div>

      {/* User Identifier Card */}
      <SidebarProfileCard
        activeProfile={activeProfile}
        syncStatus={syncStatus}
        onOpenModal={onOpenProfileModal}
        onSignOut={onSignOut}
      />

      {/* Scrollable Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {/* Mes Favoris */}
        <div>
          <button
            type="button"
            onClick={() => onSelect("favorites")}
            className={cn(
              "relative w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors",
              isFavoritesSelected
                ? "text-white"
                : "text-zinc-300 hover:text-white hover:bg-zinc-800/45"
            )}
          >
            {isFavoritesSelected && (
              <motion.span
                layoutId={`${layoutPrefix}-active-nav`}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/15 via-zinc-800/90 to-zinc-800/80 border border-amber-500/35"
              />
            )}
            <span className="relative z-10 flex items-center gap-2.5">
              <span className="h-6 w-6 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              </span>
              <span className="text-sm font-semibold">Mes Favoris</span>
            </span>
            <span className="relative z-10 font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-900/90 border border-zinc-700/70 text-amber-300 tabular-score">
              {favorites.length}
            </span>
          </button>
        </div>

        {/* Favorite Teams Quick List */}
        {favoriteTeams.length > 0 && (
          <div className="space-y-1">
            <div className="px-2.5 pb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Heart className="h-3 w-3 text-rose-400 fill-rose-400" />
                Mes Équipes
              </span>
              <span className="font-mono text-[10px] text-zinc-500 tabular-score">
                {favoriteTeams.length}
              </span>
            </div>
            <div className="space-y-0.5">
              {favoriteTeams.map((team) => (
                <button
                  key={`${team.leagueId}:${team.teamId}`}
                  type="button"
                  onClick={() => onSelectTeam(team)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left text-zinc-300 hover:text-white hover:bg-zinc-800/55 transition-colors"
                >
                  <TeamLogo
                    src={team.logo}
                    alt={team.name}
                    fallbackText={team.abbreviation}
                    size="xs"
                  />
                  <span className="text-[12px] font-medium truncate flex-1">
                    {team.shortName}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500 uppercase">
                    {team.abbreviation}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sports Groups */}
        {SPORT_ORDER.map((sport) => {
          const sportLeagues = getLeaguesBySport(sport);
          const meta = SPORT_META[sport];

          return (
            <div key={sport} className="space-y-1">
              <div className="px-2.5 pb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                <SportIcon sport={sport} className="h-3.5 w-3.5 text-zinc-400" />
                <span>{meta.label}</span>
              </div>

              <div className="space-y-0.5">
                {sportLeagues.map((league) => (
                  <LeagueNavItem
                    key={league.id}
                    league={league}
                    isSelected={selected === league.id}
                    isPinned={favorites.includes(league.id)}
                    onSelect={() => onSelect(league.id)}
                    onToggleFavorite={() => onToggleFavorite(league.id)}
                    layoutPrefix={layoutPrefix}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer Install PWA + Options & Status */}
      <div className="px-3 py-3 border-t border-zinc-800/70 space-y-2">
        {canInstall && (
          <button
            type="button"
            onClick={onInstallApp}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold accent-bg-soft border transition-all hover:brightness-110"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Installer l&apos;application</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-800/70 transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 accent-text" />
            <span>Options &amp; Thèmes</span>
          </button>
          <span className="font-mono text-[10px] accent-text pr-1">
            {LEAGUES.length} ligues
          </span>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  selected,
  onSelect,
  favorites,
  onToggleFavorite,
  favoriteTeams,
  onSelectTeam,
  activeProfile,
  syncStatus,
  onOpenProfileModal,
  onSignOut,
  onOpenSettings,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { canInstall, promptInstall } = usePwaInstall();

  const handleInstallApp = () => {
    void promptInstall();
  };

  const handleMobileSelect = (sel: NavSelection) => {
    onSelect(sel);
    setMobileOpen(false);
  };

  const handleMobileSelectTeam = (team: TeamRef) => {
    onSelectTeam(team);
    setMobileOpen(false);
  };

  const handleMobileOpenProfile = () => {
    setMobileOpen(false);
    onOpenProfileModal();
  };

  const handleMobileOpenSettings = () => {
    setMobileOpen(false);
    onOpenSettings();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 h-screen sticky top-0 border-r border-zinc-800/80 app-sidebar-surface backdrop-blur-xl">
        <SidebarContent
          selected={selected}
          onSelect={onSelect}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          favoriteTeams={favoriteTeams}
          onSelectTeam={onSelectTeam}
          activeProfile={activeProfile}
          syncStatus={syncStatus}
          onOpenProfileModal={onOpenProfileModal}
          onSignOut={onSignOut}
          onOpenSettings={onOpenSettings}
          canInstall={canInstall}
          onInstallApp={handleInstallApp}
          layoutPrefix="desktop"
        />
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/90 backdrop-blur-xl">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu des compétitions"
              className="p-2 -ml-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800/70 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <BrandLogo size="sm" />
              <span className="text-sm font-bold tracking-tight text-white">
                Pulse<span className="text-emerald-400">Sports</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canInstall && (
              <button
                type="button"
                onClick={handleInstallApp}
                title="Installer l'application"
                aria-label="Installer l'application"
                className="p-1.5 rounded-full accent-bg-soft border transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Options et thèmes"
              className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 accent-text" />
            </button>

            <button
              type="button"
              onClick={onOpenProfileModal}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium border transition-colors",
                activeProfile
                  ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-300"
              )}
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[85px] truncate">
                {activeProfile ? activeProfile.displayName : "S'identifier"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelect("favorites")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors",
                selected === "favorites"
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-300"
              )}
            >
              <Star
                className={cn(
                  "h-3.5 w-3.5",
                  selected === "favorites" && "fill-amber-400 text-amber-400"
                )}
              />
              Favoris ({favorites.length})
            </button>
          </div>
        </div>

        {/* Horizontal quick-pill league bar on mobile */}
        <div className="px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {LEAGUES.map((league) => {
            const active = selected === league.id;
            return (
              <button
                key={league.id}
                type="button"
                onClick={() => onSelect(league.id)}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors",
                  active
                    ? "bg-zinc-800 border-zinc-600 text-white"
                    : "bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200"
                )}
              >
                <span>{league.shortName}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-[#0B0B0E] border-r border-zinc-800 lg:hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
                className="absolute right-3 top-4 z-30 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/80"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent
                selected={selected}
                onSelect={handleMobileSelect}
                favorites={favorites}
                onToggleFavorite={onToggleFavorite}
                favoriteTeams={favoriteTeams}
                onSelectTeam={handleMobileSelectTeam}
                activeProfile={activeProfile}
                syncStatus={syncStatus}
                onOpenProfileModal={handleMobileOpenProfile}
                onSignOut={onSignOut}
                onOpenSettings={handleMobileOpenSettings}
                canInstall={canInstall}
                onInstallApp={() => {
                  setMobileOpen(false);
                  handleInstallApp();
                }}
                layoutPrefix="mobile"
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
