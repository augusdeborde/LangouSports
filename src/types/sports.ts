export type SportType = "soccer" | "basketball" | "tennis";

export type MatchState = "live" | "upcoming" | "finished";

export type ViewTab = "results" | "schedule" | "standings";

export interface LeagueConfig {
  id: string;
  sport: SportType;
  slug: string;
  name: string;
  shortName: string;
  country: string;
  accentColor: string;
  badgeText: string;
  logoUrl?: string;
}

export interface TennisSetScore {
  games: number;
  tiebreak?: number;
  won?: boolean;
}

export interface MatchGoalDetail {
  minute: string;
  player: string;
  teamId: string;
  isOwnGoal?: boolean;
  isPenalty?: boolean;
}

export interface UnifiedCompetitor {
  id: string;
  name: string;
  shortName: string;
  abbreviation: string;
  homeAway: "home" | "away";
  logo?: string;
  flagUrl?: string;
  flagAlt?: string;
  score: string;
  numericScore: number;
  winner: boolean;
  record?: string;
  form?: string;
  seed?: number;
  isServing?: boolean;
  quarterScores?: number[];
  setScores?: TennisSetScore[];
}

export interface UnifiedMatch {
  id: string;
  sport: SportType;
  leagueId: string;
  leagueName: string;
  leagueShortName: string;
  startTime: string;
  state: MatchState;
  statusLabel: string;
  statusDetail: string;
  clock?: string;
  period?: number;
  venue?: string;
  city?: string;
  court?: string;
  tournamentId?: string;
  tournamentName?: string;
  isMajor?: boolean;
  round?: string;
  groupingName?: string;
  competitors: [UnifiedCompetitor, UnifiedCompetitor];
  goals?: MatchGoalDetail[];
  note?: string;
}

export interface TennisGrouping {
  slug: string;
  name: string;
  matches: UnifiedMatch[];
}

export interface TennisTournament {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
  venue?: string;
  isMajor: boolean;
  groupings: TennisGrouping[];
  totalMatches: number;
  liveMatches: number;
}

export interface ScoreboardResponse {
  sport: SportType;
  leagueId: string;
  leagueName: string;
  date?: string;
  fetchedAt: string;
  matches: UnifiedMatch[];
  tournaments?: TennisTournament[];
}

export interface FavoritesScoreboardResponse {
  date?: string;
  fetchedAt: string;
  leagues: ScoreboardResponse[];
  totalLive: number;
  totalMatches: number;
}

export type SoccerZoneType =
  | "ucl"
  | "ucl_qual"
  | "uel"
  | "uecl"
  | "advance"
  | "relegation_playoff"
  | "relegation"
  | "neutral";

export interface SoccerStandingZone {
  label: string;
  color: string;
  type: SoccerZoneType;
}

export interface SoccerStandingRow {
  rank: number;
  teamId: string;
  teamName: string;
  shortName: string;
  abbreviation: string;
  logo?: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
  zone?: SoccerStandingZone;
}

export interface SoccerStandingGroup {
  name: string;
  rows: SoccerStandingRow[];
}

export type NbaZoneType = "playoffs" | "playin" | "eliminated";

export interface NbaStandingRow {
  rank: number;
  teamId: string;
  teamName: string;
  shortName: string;
  abbreviation: string;
  logo?: string;
  wins: number;
  losses: number;
  winPct: string;
  gamesBehind: string;
  streak: string;
  homeRecord: string;
  roadRecord: string;
  lastTen: string;
  pointDiff: string;
  zone: NbaZoneType;
}

export interface NbaConferenceStandings {
  id: "east" | "west";
  name: string;
  rows: NbaStandingRow[];
}

export interface TennisRankingRow {
  rank: number;
  previousRank: number;
  movement: number;
  trend: "up" | "down" | "same";
  athleteId: string;
  name: string;
  shortName: string;
  countryCode: string;
  countryName: string;
  flagUrl?: string;
  headshotUrl?: string;
  points: number;
  age?: number;
}

export type StandingsResponse =
  | {
      sport: "soccer";
      leagueId: string;
      leagueName: string;
      seasonName?: string;
      fetchedAt: string;
      groups: SoccerStandingGroup[];
    }
  | {
      sport: "basketball";
      leagueId: string;
      leagueName: string;
      seasonName?: string;
      fetchedAt: string;
      conferences: NbaConferenceStandings[];
    }
  | {
      sport: "tennis";
      leagueId: string;
      leagueName: string;
      seasonName?: string;
      fetchedAt: string;
      rankings: TennisRankingRow[];
    };

// ---------- Club / Team Detail & Favorite Teams ----------

export type TeamSportType = "soccer" | "basketball";

export interface TeamRef {
  sport: TeamSportType;
  leagueId: string;
  teamId: string;
  name: string;
  shortName: string;
  abbreviation: string;
  logo?: string;
  color?: string;
}

export interface TeamStatItem {
  label: string;
  value: string;
  subtext?: string;
  tone?: "positive" | "negative" | "neutral";
}

export type MatchOutcome = "W" | "D" | "L";

export interface TeamMatchItem {
  id: string;
  date: string;
  state: MatchState;
  statusLabel: string;
  isHome: boolean;
  teamScore?: string;
  opponentScore?: string;
  outcome?: MatchOutcome;
  opponent: {
    id: string;
    name: string;
    shortName: string;
    abbreviation: string;
    logo?: string;
  };
  competitionName?: string;
  venue?: string;
}

export interface LineupPlayer {
  id: string;
  name: string;
  shortName: string;
  jersey?: string;
  position: string;
  positionFull?: string;
  starter: boolean;
  subbedIn?: boolean;
  subbedOut?: boolean;
  formationPlace?: number;
  headshot?: string;
  flagUrl?: string;
  stats?: Array<{ label: string; value: string }>;
}

export interface TeamLastLineup {
  matchId: string;
  matchDate: string;
  opponentName: string;
  scoreLine: string;
  formation?: string;
  starters: LineupPlayer[];
  substitutes: LineupPlayer[];
}

export type RosterPositionGroup =
  | "GK"
  | "DEF"
  | "MID"
  | "FWD"
  | "G"
  | "F"
  | "C"
  | "OTHER";

export interface RosterPlayer {
  id: string;
  name: string;
  shortName: string;
  jersey?: string;
  position: string;
  positionGroup: RosterPositionGroup;
  age?: number;
  height?: string;
  citizenship?: string;
  flagUrl?: string;
  headshot?: string;
  appearances?: number;
  goals?: number;
  assists?: number;
}

export interface TeamDetailResponse {
  sport: TeamSportType;
  leagueId: string;
  leagueName: string;
  teamId: string;
  name: string;
  shortName: string;
  abbreviation: string;
  logo?: string;
  color?: string;
  standingSummary?: string;
  recordSummary?: string;
  venue?: string;
  form: MatchOutcome[];
  seasonStats: TeamStatItem[];
  recentMatches: TeamMatchItem[];
  upcomingMatches: TeamMatchItem[];
  lastLineup?: TeamLastLineup;
  roster: RosterPlayer[];
  fetchedAt: string;
}

export interface FavoriteTeamSnapshot {
  team: TeamRef;
  leagueName: string;
  standingSummary?: string;
  recordSummary?: string;
  form: MatchOutcome[];
  liveMatch?: TeamMatchItem;
  lastMatch?: TeamMatchItem;
  nextMatch?: TeamMatchItem;
}

export interface FavoriteTeamsSnapshotsResponse {
  fetchedAt: string;
  teams: FavoriteTeamSnapshot[];
}

// ---------- Match Detail (Season Comparison + Head-to-Head) ----------

export interface MatchComparisonStat {
  label: string;
  teamAValue: string;
  teamBValue: string;
  teamANumeric?: number;
  teamBNumeric?: number;
  higherIsBetter?: boolean;
}

export interface HeadToHeadMatch {
  id: string;
  date: string;
  completed: boolean;
  homeTeam: {
    id: string;
    name: string;
    abbreviation: string;
    logo?: string;
    score?: string;
    winner: boolean;
  };
  awayTeam: {
    id: string;
    name: string;
    abbreviation: string;
    logo?: string;
    score?: string;
    winner: boolean;
  };
}

export interface TeamRecentFormGame {
  id: string;
  date: string;
  atVs: string;
  opponentName: string;
  opponentAbbreviation: string;
  opponentLogo?: string;
  score: string;
  outcome: MatchOutcome;
  competitionName?: string;
}

export interface MatchDetailResponse {
  matchId: string;
  sport: TeamSportType;
  leagueId: string;
  leagueName: string;
  teamA: TeamRef & { score?: string; record?: string; rank?: number };
  teamB: TeamRef & { score?: string; record?: string; rank?: number };
  comparisonStats: MatchComparisonStat[];
  h2hSummary: {
    teamAWins: number;
    draws: number;
    teamBWins: number;
    totalPlayed: number;
  };
  headToHeadMatches: HeadToHeadMatch[];
  upcomingSeriesMatches: HeadToHeadMatch[];
  teamARecentGames: TeamRecentFormGame[];
  teamBRecentGames: TeamRecentFormGame[];
  fetchedAt: string;
}

// ---------- Global Search & Player Detail ----------

export interface SearchPlayerResult {
  athleteId: string;
  name: string;
  sport: SportType;
  leagueSlug: string;
  subtitle?: string;
  description?: string;
  headshotUrl?: string;
  webUrl?: string;
}

export interface SearchClubResult {
  team: TeamRef;
  leagueName: string;
}

export interface GlobalSearchResults {
  query: string;
  leagues: LeagueConfig[];
  clubs: SearchClubResult[];
  players: SearchPlayerResult[];
}

export interface PlayerStatSplit {
  title: string;
  items: Array<{ label: string; value: string }>;
}

export interface PlayerRecentGame {
  id: string;
  date: string;
  atVs: string;
  opponentName: string;
  score: string;
  outcome: MatchOutcome;
  leagueName?: string;
  statSummary?: string;
}

export interface PlayerDetailResponse {
  athleteId: string;
  name: string;
  sport: SportType;
  subtitle?: string;
  headshotUrl?: string;
  flagUrl?: string;
  countryName?: string;
  age?: number;
  worldRank?: number;
  previousRank?: number;
  rankingPoints?: number;
  statSplits: PlayerStatSplit[];
  recentGames: PlayerRecentGame[];
  webUrl?: string;
  fetchedAt: string;
}



