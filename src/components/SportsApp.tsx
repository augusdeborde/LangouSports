"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CalendarX2,
  RefreshCw,
  Star,
} from "lucide-react";
import { getLeagueById } from "@/config/leagues";
import {
  MatchState,
  SearchPlayerResult,
  TeamRef,
  UnifiedMatch,
  ViewTab,
} from "@/types/sports";
import { cn, formatEspnDateParam } from "@/lib/utils";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useFavoriteTeamsSnapshots } from "@/hooks/useTeamData";
import {
  useElapsedSeconds,
  useFavoritesScoreboard,
  useScoreFlashTracker,
  useScoreboard,
  useStandings,
} from "@/hooks/useSportsData";
import { NavSelection, Sidebar } from "@/components/layout/Sidebar";
import { ProfileModal } from "@/components/layout/ProfileSwitcher";
import { TopBar } from "@/components/layout/TopBar";
import { HomeSearchBar } from "@/components/search/HomeSearchBar";
import { DateNavigator } from "@/components/matches/DateNavigator";
import { TeamMatchCard } from "@/components/matches/TeamMatchCard";
import { TennisTournamentSection } from "@/components/matches/TennisTournamentSection";
import { SoccerStandingsTable } from "@/components/standings/SoccerStandingsTable";
import { NbaStandingsTable } from "@/components/standings/NbaStandingsTable";
import { TennisRankingsTable } from "@/components/standings/TennisRankingsTable";
import { FavoriteTeamsStrip } from "@/components/teams/FavoriteTeamsStrip";
import { TeamDetailDrawer } from "@/components/teams/TeamDetailDrawer";
import { MatchDetailDrawer } from "@/components/matches/MatchDetailDrawer";
import { PlayerDetailDrawer } from "@/components/players/PlayerDetailDrawer";
import { SettingsModal } from "@/components/settings/SettingsModal";
import {
  MatchGridSkeleton,
  StandingsTableSkeleton,
} from "@/components/ui/SkeletonLoaders";
import { TeamLogo } from "@/components/ui/TeamLogo";

const STATE_FILTERS: Array<{ id: "all" | MatchState; label: string }> = [
  { id: "all", label: "Tous" },
  { id: "live", label: "En direct" },
  { id: "upcoming", label: "À venir" },
  { id: "finished", label: "Terminés" },
];

export function SportsApp() {
  const {
    activeProfile,
    knownProfiles,
    syncStatus,
    isLoadingProfile,
    signIn,
    signOut,
    settings,
    updateSettings,
    resetSettings,
    favoriteLeagues: favorites,
    toggleFavoriteLeague: toggleFavorite,
    isFavoriteLeague: isFavorite,
    favoriteTeams,
    isFavoriteTeam,
    toggleFavoriteTeam,
    removeFavoriteTeam,
  } = useUserProfile();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<TeamRef | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<UnifiedMatch | null>(null);
  const [selectedPlayer, setSelectedPlayer] =
    useState<SearchPlayerResult | null>(null);
  const [selection, setSelection] = useState<NavSelection>("favorites");
  const [activeTab, setActiveTab] = useState<ViewTab>("results");
  const [scheduleDate, setScheduleDate] = useState<string>(() =>
    formatEspnDateParam(new Date())
  );
  const [stateFilter, setStateFilter] = useState<"all" | MatchState>("all");

  const isFavoritesMode = selection === "favorites";
  const currentLeague = useMemo(
    () => (isFavoritesMode ? null : getLeagueById(selection) ?? null),
    [isFavoritesMode, selection]
  );

  // Switch cleanly away from standings if moving to favorites & scroll to top
  const handleSelectNav = (next: NavSelection) => {
    setSelection(next);
    setStateFilter("all");
    if (next === "favorites" && activeTab === "standings") {
      setActiveTab("results");
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const queryDate = activeTab === "schedule" ? scheduleDate : undefined;

  // Queries
  const singleScoreboard = useScoreboard(
    currentLeague,
    queryDate,
    !isFavoritesMode && activeTab !== "standings",
    settings.refreshIntervalSec
  );

  const singleStandings = useStandings(
    currentLeague,
    !isFavoritesMode && activeTab === "standings"
  );

  const favoritesScoreboard = useFavoritesScoreboard(
    favorites,
    queryDate,
    isFavoritesMode,
    settings.refreshIntervalSec
  );

  const favoriteTeamsSnapshots = useFavoriteTeamsSnapshots(
    favoriteTeams,
    isFavoritesMode
  );

  // Active query metadata for status bar
  const activeQuery = isFavoritesMode
    ? favoritesScoreboard
    : activeTab === "standings"
      ? singleStandings
      : singleScoreboard;

  const elapsedSeconds = useElapsedSeconds(activeQuery.dataUpdatedAt);

  // Collect all visible matches for flash detection & live counters
  const allMatches = useMemo<UnifiedMatch[]>(() => {
    if (isFavoritesMode) {
      return (favoritesScoreboard.data?.leagues ?? []).flatMap((l) => l.matches);
    }
    return singleScoreboard.data?.matches ?? [];
  }, [isFavoritesMode, favoritesScoreboard.data, singleScoreboard.data]);

  const flashingKeys = useScoreFlashTracker(allMatches, {
    flashEnabled: settings.scoreFlash,
    soundAlert: settings.soundAlert,
    desktopNotifications: settings.desktopNotifications,
  });

  const liveCount = useMemo(
    () => allMatches.filter((m) => m.state === "live").length,
    [allMatches]
  );

  const filteredSingleMatches = useMemo(() => {
    const base = singleScoreboard.data?.matches ?? [];
    if (stateFilter === "all") return base;
    return base.filter((m) => m.state === stateFilter);
  }, [singleScoreboard.data, stateFilter]);

  const handleManualRefresh = () => {
    void activeQuery.refetch();
    if (isFavoritesMode && favoriteTeams.length > 0) {
      void favoriteTeamsSnapshots.refetch();
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar
        selected={selection}
        onSelect={handleSelectNav}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        favoriteTeams={favoriteTeams}
        onSelectTeam={setSelectedTeam}
        activeProfile={activeProfile}
        syncStatus={syncStatus}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        onSignOut={signOut}
        onOpenSettings={() => setSettingsModalOpen(true)}
      />

      <main className="flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          <TopBar
            isFavoritesMode={isFavoritesMode}
            league={currentLeague}
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setStateFilter("all");
            }}
            isPinned={currentLeague ? isFavorite(currentLeague.id) : false}
            onToggleFavorite={
              currentLeague
                ? () => toggleFavorite(currentLeague.id)
                : undefined
            }
            elapsedSeconds={elapsedSeconds}
            isFetching={activeQuery.isFetching}
            onManualRefresh={handleManualRefresh}
            liveCount={liveCount}
            antiSpoiler={settings.antiSpoiler}
            refreshIntervalSec={settings.refreshIntervalSec}
            onOpenSettings={() => setSettingsModalOpen(true)}
          />

          {/* Global Search on Home Page (Clubs, Leagues, Players) */}
          {isFavoritesMode && (
            <HomeSearchBar
              onSelectLeague={(leagueId) => handleSelectNav(leagueId)}
              onSelectClub={(team) => setSelectedTeam(team)}
              onSelectPlayer={(player) => setSelectedPlayer(player)}
              isFavoriteLeague={isFavorite}
              onToggleFavoriteLeague={toggleFavorite}
              isFavoriteTeam={isFavoriteTeam}
              onToggleFavoriteTeam={toggleFavoriteTeam}
            />
          )}

          {/* Schedule Date Strip */}
          {activeTab === "schedule" && (
            <DateNavigator
              selectedDate={scheduleDate}
              onSelectDate={setScheduleDate}
            />
          )}

          {/* Status Filter Strip (Results & Schedule) */}
          {activeTab !== "standings" && allMatches.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {STATE_FILTERS.map((f) => {
                  const count =
                    f.id === "all"
                      ? allMatches.length
                      : allMatches.filter((m) => m.state === f.id).length;
                  const active = stateFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStateFilter(f.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors",
                        active
                          ? "bg-zinc-100 text-zinc-950 border-zinc-100"
                          : "bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700"
                      )}
                    >
                      <span>{f.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[10px] tabular-score",
                          active ? "text-zinc-600" : "text-zinc-500"
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-zinc-500 font-mono tabular-score">
                {allMatches.length} rencontre{allMatches.length > 1 ? "s" : ""}
              </span>
            </div>
          )}

          {/* Main Animated Content Area */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selection}-${activeTab}-${activeTab === "schedule" ? scheduleDate : "live"}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {/* ERROR STATE */}
              {activeQuery.isError ? (
                <div className="glass-card rounded-2xl p-8 text-center space-y-3 border-rose-500/30">
                  <AlertTriangle className="h-8 w-8 text-rose-400 mx-auto" />
                  <h3 className="text-base font-semibold text-zinc-100">
                    Impossible de charger les données ESPN
                  </h3>
                  <p className="text-sm text-zinc-400 max-w-md mx-auto">
                    {activeQuery.error instanceof Error
                      ? activeQuery.error.message
                      : "Une erreur réseau est survenue lors de la récupération des données."}
                  </p>
                  <button
                    type="button"
                    onClick={handleManualRefresh}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-4 py-2 text-xs font-medium text-white transition-colors"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Réessayer
                  </button>
                </div>
              ) : isFavoritesMode ? (
                /* ================= FAVORITES AGGREGATED VIEW ================= */
                <div className="space-y-8">
                  {/* Mes Équipes Favorites sur la page d'accueil */}
                  <FavoriteTeamsStrip
                    favoriteTeams={favoriteTeams}
                    snapshots={favoriteTeamsSnapshots.data?.teams ?? []}
                    isLoading={favoriteTeamsSnapshots.isLoading}
                    onSelectTeam={setSelectedTeam}
                    onRemoveTeam={removeFavoriteTeam}
                  />

                  {favorites.length === 0 ? (
                    <div className="glass-card rounded-2xl p-10 text-center space-y-3">
                      <Star className="h-8 w-8 text-amber-400/70 mx-auto" />
                      <h3 className="text-base font-semibold text-zinc-100">
                        Aucune compétition épinglée
                      </h3>
                      <p className="text-sm text-zinc-400 max-w-md mx-auto">
                        Cliquez sur l&apos;étoile à côté de vos championnats
                        préférés (Ligue 1, Champions League, NBA, ATP...) dans la
                        barre latérale pour les regrouper ici.
                      </p>
                    </div>
                  ) : favoritesScoreboard.isLoading ? (
                    <MatchGridSkeleton count={6} />
                  ) : (
                    <div className="space-y-8">
                      {(favoritesScoreboard.data?.leagues ?? []).map((board) => {
                        const leagueCfg = getLeagueById(board.leagueId);
                        const matches =
                          stateFilter === "all"
                            ? board.matches
                            : board.matches.filter(
                                (m) => m.state === stateFilter
                              );

                        const hasTennisTournaments =
                          board.sport === "tennis" &&
                          (board.tournaments?.length ?? 0) > 0;

                        if (stateFilter !== "all" && matches.length === 0) {
                          return null;
                        }

                        return (
                          <section key={board.leagueId} className="space-y-3.5">
                            {/* League section header */}
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <TeamLogo
                                  src={leagueCfg?.logoUrl}
                                  alt={board.leagueName}
                                  fallbackText={leagueCfg?.badgeText ?? "SP"}
                                  size="sm"
                                />
                                <h3 className="text-base font-bold text-zinc-100 truncate">
                                  {board.leagueName}
                                </h3>
                                <span className="font-mono text-xs text-zinc-500 tabular-score">
                                  ({matches.length})
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setSelection(board.leagueId);
                                  setActiveTab("standings");
                                }}
                                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 hover:text-emerald-400 transition-colors shrink-0"
                              >
                                <span>
                                  {board.sport === "tennis"
                                    ? "Top 100"
                                    : "Classement"}
                                </span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            {board.sport === "tennis" &&
                            hasTennisTournaments ? (
                              <TennisTournamentSection
                                tournaments={board.tournaments ?? []}
                                flashingKeys={flashingKeys}
                                stateFilter={stateFilter}
                              />
                            ) : matches.length === 0 ? (
                              <div className="glass-panel rounded-2xl px-5 py-6 text-sm text-zinc-500 flex items-center gap-2.5">
                                <CalendarX2 className="h-4 w-4 shrink-0" />
                                <span>
                                  Aucun match programmé pour cette date en{" "}
                                  {board.leagueName}.
                                </span>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                                {matches.map((match, idx) => (
                                  <TeamMatchCard
                                    key={match.id}
                                    match={match}
                                    index={idx}
                                    flashingKeys={flashingKeys}
                                    onSelectMatch={setSelectedMatch}
                                    onSelectTeam={setSelectedTeam}
                                    isFavoriteTeam={isFavoriteTeam}
                                    settings={settings}
                                  />
                                ))}
                              </div>
                            )}
                          </section>
                        );
                      })}

                      {stateFilter !== "all" &&
                        allMatches.filter((m) => m.state === stateFilter)
                          .length === 0 && (
                          <div className="glass-card rounded-2xl p-10 text-center text-sm text-zinc-400">
                            Aucun match ne correspond à ce statut dans vos
                            favoris actuellement.
                          </div>
                        )}
                    </div>
                  )}
                </div>
              ) : activeTab === "standings" ? (
                /* ================= STANDINGS VIEW ================= */
                singleStandings.isLoading ? (
                  <StandingsTableSkeleton rows={14} />
                ) : singleStandings.data?.sport === "soccer" ? (
                  <SoccerStandingsTable
                    leagueId={singleStandings.data.leagueId}
                    groups={singleStandings.data.groups}
                    seasonName={singleStandings.data.seasonName}
                    onSelectTeam={setSelectedTeam}
                    isFavoriteTeam={isFavoriteTeam}
                    onToggleFavoriteTeam={toggleFavoriteTeam}
                  />
                ) : singleStandings.data?.sport === "basketball" ? (
                  <NbaStandingsTable
                    leagueId={singleStandings.data.leagueId}
                    conferences={singleStandings.data.conferences}
                    seasonName={singleStandings.data.seasonName}
                    onSelectTeam={setSelectedTeam}
                    isFavoriteTeam={isFavoriteTeam}
                    onToggleFavoriteTeam={toggleFavoriteTeam}
                  />
                ) : singleStandings.data?.sport === "tennis" ? (
                  <TennisRankingsTable
                    rankings={singleStandings.data.rankings}
                    seasonName={singleStandings.data.seasonName}
                  />
                ) : null
              ) : singleScoreboard.isLoading ? (
                /* ================= SINGLE LEAGUE SCOREBOARD LOADING ================= */
                <MatchGridSkeleton count={6} />
              ) : currentLeague?.sport === "tennis" ? (
                /* ================= SINGLE LEAGUE TENNIS VIEW ================= */
                <TennisTournamentSection
                  tournaments={singleScoreboard.data?.tournaments ?? []}
                  flashingKeys={flashingKeys}
                  stateFilter={stateFilter}
                />
              ) : filteredSingleMatches.length === 0 ? (
                /* ================= EMPTY MATCHES STATE ================= */
                <div className="glass-card rounded-2xl p-12 text-center space-y-2.5">
                  <CalendarX2 className="h-9 w-9 text-zinc-600 mx-auto" />
                  <h3 className="text-base font-semibold text-zinc-200">
                    Aucun match trouvé
                  </h3>
                  <p className="text-sm text-zinc-400 max-w-md mx-auto">
                    {activeTab === "schedule"
                      ? `Aucune rencontre de ${currentLeague?.name} n'est programmée à cette date. Essayez une autre journée dans le calendrier ci-dessus.`
                      : stateFilter !== "all"
                        ? "Aucun match ne correspond au filtre sélectionné."
                        : `Aucun match de ${currentLeague?.name} n'est programmé aujourd'hui.`}
                  </p>
                  {activeTab === "results" && stateFilter === "all" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("schedule")}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-100 transition-colors"
                    >
                      Voir le calendrier des prochains jours
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                /* ================= FOOTBALL & NBA MATCH GRID ================= */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {filteredSingleMatches.map((match, idx) => (
                    <TeamMatchCard
                      key={match.id}
                      match={match}
                      index={idx}
                      flashingKeys={flashingKeys}
                      onSelectMatch={setSelectedMatch}
                      onSelectTeam={setSelectedTeam}
                      isFavoriteTeam={isFavoriteTeam}
                      settings={settings}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Slide-over Club / Team Detail Drawer */}
      <TeamDetailDrawer
        team={selectedTeam}
        onClose={() => setSelectedTeam(null)}
        onSelectTeam={setSelectedTeam}
        isFavorite={
          selectedTeam
            ? isFavoriteTeam(selectedTeam.leagueId, selectedTeam.teamId)
            : false
        }
        onToggleFavorite={toggleFavoriteTeam}
      />

      {/* Slide-over Match Detail Drawer (Season Stats Comparison + H2H) */}
      <MatchDetailDrawer
        match={selectedMatch}
        onClose={() => setSelectedMatch(null)}
        onSelectTeam={setSelectedTeam}
      />

      {/* Slide-over Player Detail Drawer */}
      <PlayerDetailDrawer
        player={selectedPlayer}
        onClose={() => setSelectedPlayer(null)}
      />

      {/* Profile / Identifier Modal */}
      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        activeProfile={activeProfile}
        knownProfiles={knownProfiles}
        isLoading={isLoadingProfile}
        onSignIn={signIn}
        onSignOut={signOut}
      />

      {/* Options & Themes Modal */}
      <SettingsModal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onResetSettings={resetSettings}
        favoriteLeagues={favorites}
        favoriteTeams={favoriteTeams}
        activeProfileName={activeProfile?.displayName}
      />
    </div>
  );
}
