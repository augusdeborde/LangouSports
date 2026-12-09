import { DEFAULT_FAVORITE_LEAGUE_IDS, getLeagueById } from "@/config/leagues";
import {
  FavoritesScoreboardResponse,
  LeagueConfig,
  MatchGoalDetail,
  MatchState,
  NbaConferenceStandings,
  NbaStandingRow,
  ScoreboardResponse,
  SoccerStandingGroup,
  SoccerStandingRow,
  SoccerStandingZone,
  StandingsResponse,
  TennisGrouping,
  TennisRankingRow,
  TennisSetScore,
  TennisTournament,
  UnifiedCompetitor,
  UnifiedMatch,
} from "@/types/sports";

// ---------- Raw ESPN JSON Types (partial, defensive) ----------

interface EspnStatusType {
  id?: string;
  name?: string;
  state?: "pre" | "in" | "post";
  completed?: boolean;
  description?: string;
  detail?: string;
  shortDetail?: string;
}

interface EspnStatus {
  clock?: number;
  displayClock?: string;
  period?: number;
  type?: EspnStatusType;
}

interface EspnFlagObject {
  href?: string;
  alt?: string;
}

interface EspnLinescore {
  value?: number;
  tiebreak?: number;
  winner?: boolean;
}

interface EspnRecord {
  name?: string;
  type?: string;
  summary?: string;
}

interface EspnTeam {
  id?: string;
  displayName?: string;
  shortDisplayName?: string;
  name?: string;
  abbreviation?: string;
  logo?: string;
  logos?: Array<{ href?: string }>;
}

interface EspnAthlete {
  id?: string;
  displayName?: string;
  fullName?: string;
  shortName?: string;
  shortname?: string;
  flag?: EspnFlagObject | string;
  flagAltText?: string;
  headshot?: string;
  age?: number;
  citizenshipCountry?: string;
}

interface EspnRoster {
  displayName?: string;
  shortDisplayName?: string;
  athletes?: EspnAthlete[];
}

interface EspnCompetitor {
  id?: string;
  order?: number;
  homeAway?: "home" | "away";
  winner?: boolean;
  score?: string;
  form?: string;
  possession?: boolean;
  curatedRank?: { current?: number };
  records?: EspnRecord[];
  linescores?: EspnLinescore[];
  team?: EspnTeam;
  athlete?: EspnAthlete;
  roster?: EspnRoster;
}

interface EspnDetail {
  type?: { id?: string; text?: string };
  clock?: { displayValue?: string };
  team?: { id?: string };
  scoringPlay?: boolean;
  ownGoal?: boolean;
  penaltyKick?: boolean;
  athletesInvolved?: Array<{ displayName?: string; shortName?: string }>;
}

interface EspnCompetition {
  id?: string;
  date?: string;
  startDate?: string;
  status?: EspnStatus;
  venue?: {
    fullName?: string;
    displayName?: string;
    court?: string;
    address?: { city?: string; country?: string; state?: string };
  };
  round?: { id?: string; displayName?: string };
  type?: { id?: string; text?: string; slug?: string };
  notes?: Array<{ text?: string; headline?: string }>;
  competitors?: EspnCompetitor[];
  details?: EspnDetail[];
}

interface EspnTennisGroupingRaw {
  grouping?: { id?: string; slug?: string; displayName?: string };
  competitions?: EspnCompetition[];
}

interface EspnEvent {
  id?: string;
  date?: string;
  endDate?: string;
  name?: string;
  shortName?: string;
  major?: boolean;
  venue?: { fullName?: string; displayName?: string };
  competitions?: EspnCompetition[];
  groupings?: EspnTennisGroupingRaw[];
}

interface EspnScoreboardRaw {
  events?: EspnEvent[];
}

interface EspnStat {
  name?: string;
  value?: number;
  displayValue?: string;
}

interface EspnStandingEntry {
  team?: EspnTeam;
  note?: { color?: string; description?: string; rank?: number };
  stats?: EspnStat[];
}

interface EspnStandingChild {
  name?: string;
  abbreviation?: string;
  standings?: {
    entries?: EspnStandingEntry[];
  };
}

interface EspnStandingsRaw {
  name?: string;
  season?: { displayName?: string; name?: string; year?: number };
  children?: EspnStandingChild[];
  standings?: { entries?: EspnStandingEntry[] };
}

interface EspnRankEntry {
  current?: number;
  previous?: number;
  points?: number;
  trend?: string;
  athlete?: EspnAthlete;
}

interface EspnRankingsRaw {
  rankings?: Array<{
    name?: string;
    ranks?: EspnRankEntry[];
  }>;
}

// ---------- URL Builders ----------

const ESPN_SITE_BASE = "https://site.api.espn.com/apis/site/v2/sports";
const ESPN_STANDINGS_BASE = "https://site.api.espn.com/apis/v2/sports";

export function buildEspnScoreboardUrl(
  league: LeagueConfig,
  dates?: string
): string {
  const base = `${ESPN_SITE_BASE}/${league.sport}/${league.slug}/scoreboard`;
  if (dates && /^\d{8}(-\d{8})?$/.test(dates)) {
    return `${base}?dates=${encodeURIComponent(dates)}`;
  }
  return base;
}

export function buildEspnStandingsUrl(league: LeagueConfig): string {
  if (league.sport === "tennis") {
    return `${ESPN_SITE_BASE}/tennis/${league.slug}/rankings`;
  }
  return `${ESPN_STANDINGS_BASE}/${league.sport}/${league.slug}/standings`;
}

// ---------- Helpers ----------

function mapMatchState(status?: EspnStatus): MatchState {
  const state = status?.type?.state;
  if (state === "in") return "live";
  if (state === "post") return "finished";
  return "upcoming";
}

function stateSortOrder(state: MatchState): number {
  if (state === "live") return 0;
  if (state === "upcoming") return 1;
  return 2;
}

function sortUnifiedMatches(matches: UnifiedMatch[]): UnifiedMatch[] {
  return [...matches].sort((a, b) => {
    const orderDiff = stateSortOrder(a.state) - stateSortOrder(b.state);
    if (orderDiff !== 0) return orderDiff;
    const tA = new Date(a.startTime).getTime() || 0;
    const tB = new Date(b.startTime).getTime() || 0;
    if (a.state === "finished") return tB - tA;
    return tA - tB;
  });
}

function getStat(stats: EspnStat[] | undefined, name: string): EspnStat | undefined {
  return stats?.find((s) => s.name === name);
}

function getTeamLogo(team?: EspnTeam): string | undefined {
  if (!team) return undefined;
  if (team.logo) return team.logo;
  if (team.logos && team.logos.length > 0) {
    return team.logos[0]?.href;
  }
  return undefined;
}

function createPlaceholderCompetitor(homeAway: "home" | "away"): UnifiedCompetitor {
  return {
    id: `tbd-${homeAway}`,
    name: "À déterminer",
    shortName: "TBD",
    abbreviation: "TBD",
    homeAway,
    score: "0",
    numericScore: 0,
    winner: false,
  };
}

// ---------- Football (Soccer) Mappers ----------

function formatSoccerStatus(status?: EspnStatus): {
  state: MatchState;
  label: string;
  detail: string;
} {
  const state = mapMatchState(status);
  const typeName = status?.type?.name ?? "";
  const displayClock = status?.displayClock ?? "";
  const shortDetail = status?.type?.shortDetail ?? "";

  if (state === "live") {
    if (typeName === "STATUS_HALFTIME") {
      return { state, label: "MT", detail: "Mi-temps" };
    }
    if (typeName === "STATUS_END_PERIOD") {
      return { state, label: "Pause", detail: "Fin de période" };
    }
    const clockText = displayClock || shortDetail || "LIVE";
    return { state, label: clockText, detail: "En direct" };
  }

  if (state === "finished") {
    if (typeName === "STATUS_FINAL_PEN") {
      return { state, label: "TAB", detail: "Tirs au but" };
    }
    if (typeName === "STATUS_FINAL_AET") {
      return { state, label: "A.P.", detail: "Après prolongations" };
    }
    if (typeName === "STATUS_POSTPONED") {
      return { state, label: "Reporté", detail: "Match reporté" };
    }
    if (typeName === "STATUS_CANCELED") {
      return { state, label: "Annulé", detail: "Match annulé" };
    }
    return { state, label: "Terminé", detail: "Fin du match" };
  }

  if (typeName === "STATUS_POSTPONED") {
    return { state, label: "Reporté", detail: "Match reporté" };
  }
  return { state, label: "À venir", detail: shortDetail || "Programmé" };
}

function extractSoccerGoals(details?: EspnDetail[]): MatchGoalDetail[] {
  if (!details || details.length === 0) return [];
  const goals: MatchGoalDetail[] = [];

  for (const detail of details) {
    const typeText = detail.type?.text?.toLowerCase() ?? "";
    const isGoal =
      Boolean(detail.scoringPlay) ||
      typeText.includes("goal") ||
      typeText.includes("penalty - scored");

    if (!isGoal) continue;

    const athlete = detail.athletesInvolved?.[0];
    const player = athlete?.shortName || athlete?.displayName;
    if (!player) continue;

    goals.push({
      minute: detail.clock?.displayValue ?? "",
      player,
      teamId: detail.team?.id ?? "",
      isOwnGoal: Boolean(detail.ownGoal) || typeText.includes("own goal"),
      isPenalty: Boolean(detail.penaltyKick) || typeText.includes("penalty"),
    });
  }

  return goals;
}

export function mapSoccerScoreboard(
  raw: EspnScoreboardRaw,
  league: LeagueConfig,
  date?: string
): ScoreboardResponse {
  const matches: UnifiedMatch[] = [];

  for (const ev of raw.events ?? []) {
    const comp = ev.competitions?.[0];
    if (!comp || !comp.competitors || comp.competitors.length < 2) continue;

    const homeRaw =
      comp.competitors.find((c) => c.homeAway === "home") ?? comp.competitors[0];
    const awayRaw =
      comp.competitors.find((c) => c.homeAway === "away") ?? comp.competitors[1];

    const statusInfo = formatSoccerStatus(comp.status);

    const mapComp = (c: EspnCompetitor, side: "home" | "away"): UnifiedCompetitor => ({
      id: c.id ?? c.team?.id ?? side,
      name: c.team?.displayName ?? c.team?.name ?? "Équipe",
      shortName: c.team?.shortDisplayName ?? c.team?.displayName ?? "Équipe",
      abbreviation: c.team?.abbreviation ?? "EQP",
      homeAway: side,
      logo: getTeamLogo(c.team),
      score: c.score ?? "0",
      numericScore: Number(c.score ?? 0) || 0,
      winner: Boolean(c.winner),
      form: c.form,
      record: c.records?.[0]?.summary,
    });

    const goals = extractSoccerGoals(comp.details);

    matches.push({
      id: comp.id ?? ev.id ?? `${league.id}-${Math.random()}`,
      sport: "soccer",
      leagueId: league.id,
      leagueName: league.name,
      leagueShortName: league.shortName,
      startTime: comp.startDate ?? comp.date ?? ev.date ?? new Date().toISOString(),
      state: statusInfo.state,
      statusLabel: statusInfo.label,
      statusDetail: statusInfo.detail,
      clock: comp.status?.displayClock,
      period: comp.status?.period,
      venue: comp.venue?.fullName,
      city: comp.venue?.address?.city,
      competitors: [mapComp(homeRaw, "home"), mapComp(awayRaw, "away")],
      goals: goals.length > 0 ? goals : undefined,
      note: comp.notes?.[0]?.headline ?? comp.notes?.[0]?.text,
    });
  }

  return {
    sport: "soccer",
    leagueId: league.id,
    leagueName: league.name,
    date,
    fetchedAt: new Date().toISOString(),
    matches: sortUnifiedMatches(matches),
  };
}

function mapSoccerZone(
  note?: { color?: string; description?: string }
): SoccerStandingZone | undefined {
  if (!note?.description) return undefined;
  const desc = note.description.toLowerCase();

  if (desc.includes("champions league qualifying")) {
    return { label: "Qualif. Ligue des Champions", color: "#34D399", type: "ucl_qual" };
  }
  if (desc.includes("champions league") || desc.includes("round of 16")) {
    return {
      label: desc.includes("round of 16")
        ? "Qualification 8es de finale"
        : "Ligue des Champions",
      color: "#10B981",
      type: "ucl",
    };
  }
  if (desc.includes("europa league")) {
    return { label: "Europa League", color: "#3B82F6", type: "uel" };
  }
  if (desc.includes("conference league")) {
    return { label: "Conference League", color: "#06B6D4", type: "uecl" };
  }
  if (desc.includes("relegation playoff")) {
    return { label: "Barrage relégation", color: "#F59E0B", type: "relegation_playoff" };
  }
  if (desc.includes("relegation")) {
    return { label: "Relégation", color: "#EF4444", type: "relegation" };
  }
  if (desc.includes("knockout") || desc.includes("playoff") || desc.includes("advance")) {
    return { label: "Barrages (Phase finale)", color: "#3B82F6", type: "advance" };
  }

  return {
    label: note.description,
    color: note.color ?? "#71717A",
    type: "neutral",
  };
}

export function mapSoccerStandings(
  raw: EspnStandingsRaw,
  league: LeagueConfig
): StandingsResponse {
  const children = raw.children && raw.children.length > 0
    ? raw.children
    : raw.standings
      ? [{ name: league.name, standings: raw.standings }]
      : [];

  const groups: SoccerStandingGroup[] = children.map((child) => {
    const entries = child.standings?.entries ?? [];
    const rows: SoccerStandingRow[] = entries.map((entry, idx) => {
      const stats = entry.stats;
      const rank =
        Number(getStat(stats, "rank")?.value) || idx + 1;
      const played = Number(getStat(stats, "gamesPlayed")?.value) || 0;
      const wins = Number(getStat(stats, "wins")?.value) || 0;
      const draws = Number(getStat(stats, "ties")?.value) || 0;
      const losses = Number(getStat(stats, "losses")?.value) || 0;
      const goalsFor = Number(getStat(stats, "pointsFor")?.value) || 0;
      const goalsAgainst = Number(getStat(stats, "pointsAgainst")?.value) || 0;
      const goalDiff =
        Number(getStat(stats, "pointDifferential")?.value) ||
        goalsFor - goalsAgainst;
      const points = Number(getStat(stats, "points")?.value) || 0;

      return {
        rank,
        teamId: entry.team?.id ?? String(idx),
        teamName: entry.team?.displayName ?? entry.team?.name ?? "Club",
        shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? "Club",
        abbreviation: entry.team?.abbreviation ?? "CLB",
        logo: getTeamLogo(entry.team),
        played,
        wins,
        draws,
        losses,
        goalsFor,
        goalsAgainst,
        goalDiff,
        points,
        zone: mapSoccerZone(entry.note),
      };
    });

    rows.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      if (b.points !== a.points) return b.points - a.points;
      return b.goalDiff - a.goalDiff;
    });

    const cleanGroupName = child.name?.includes("League Phase")
      ? "Phase de Ligue"
      : child.name ?? league.name;

    return {
      name: cleanGroupName,
      rows,
    };
  });

  return {
    sport: "soccer",
    leagueId: league.id,
    leagueName: league.name,
    seasonName: raw.season?.displayName ?? raw.season?.name,
    fetchedAt: new Date().toISOString(),
    groups,
  };
}

// ---------- Basketball (NBA) Mappers ----------

function formatNbaPeriod(period?: number): string {
  if (!period || period <= 0) return "";
  if (period <= 4) return `Q${period}`;
  const ot = period - 4;
  return ot === 1 ? "OT" : `${ot}OT`;
}

function formatNbaStatus(status?: EspnStatus): {
  state: MatchState;
  label: string;
  detail: string;
} {
  const state = mapMatchState(status);
  const typeName = status?.type?.name ?? "";
  const period = status?.period ?? 0;
  const clock = status?.displayClock ?? "";

  if (state === "live") {
    if (typeName === "STATUS_HALFTIME") {
      return { state, label: "MT", detail: "Mi-temps" };
    }
    const pLabel = formatNbaPeriod(period);
    if (typeName === "STATUS_END_PERIOD") {
      return { state, label: `Fin ${pLabel}`, detail: `Fin ${pLabel}` };
    }
    const combined = [pLabel, clock].filter(Boolean).join(" ");
    return { state, label: combined || "LIVE", detail: "En direct" };
  }

  if (state === "finished") {
    if (period > 4) {
      return { state, label: `Terminé (${formatNbaPeriod(period)})`, detail: "Final" };
    }
    return { state, label: "Terminé", detail: "Final" };
  }

  return { state, label: "À venir", detail: status?.type?.shortDetail ?? "Programmé" };
}

export function mapBasketballScoreboard(
  raw: EspnScoreboardRaw,
  league: LeagueConfig,
  date?: string
): ScoreboardResponse {
  const matches: UnifiedMatch[] = [];

  for (const ev of raw.events ?? []) {
    const comp = ev.competitions?.[0];
    if (!comp || !comp.competitors || comp.competitors.length < 2) continue;

    // In NBA, Away is traditionally listed first (or Home vs Away). We keep Away then Home or Home then Away consistently:
    // Let's keep Home first and Away second for unified Football/NBA consistency, while labeling home/away clearly.
    const awayRaw =
      comp.competitors.find((c) => c.homeAway === "away") ?? comp.competitors[0];
    const homeRaw =
      comp.competitors.find((c) => c.homeAway === "home") ?? comp.competitors[1];

    const statusInfo = formatNbaStatus(comp.status);

    const mapTeam = (c: EspnCompetitor, side: "home" | "away"): UnifiedCompetitor => {
      const overallRecord =
        c.records?.find((r) => r.type === "total" || r.name === "overall")?.summary ??
        c.records?.[0]?.summary;

      const quarterScores =
        c.linescores && c.linescores.length > 0
          ? c.linescores.map((l) => Math.round(Number(l.value ?? 0)))
          : undefined;

      return {
        id: c.id ?? c.team?.id ?? side,
        name: c.team?.displayName ?? c.team?.name ?? "Équipe",
        shortName: c.team?.shortDisplayName ?? c.team?.displayName ?? "Équipe",
        abbreviation: c.team?.abbreviation ?? "NBA",
        homeAway: side,
        logo: getTeamLogo(c.team),
        score: c.score ?? "0",
        numericScore: Number(c.score ?? 0) || 0,
        winner: Boolean(c.winner),
        record: overallRecord,
        quarterScores,
      };
    };

    matches.push({
      id: comp.id ?? ev.id ?? `${league.id}-${Math.random()}`,
      sport: "basketball",
      leagueId: league.id,
      leagueName: league.name,
      leagueShortName: league.shortName,
      startTime: comp.startDate ?? comp.date ?? ev.date ?? new Date().toISOString(),
      state: statusInfo.state,
      statusLabel: statusInfo.label,
      statusDetail: statusInfo.detail,
      clock: comp.status?.displayClock,
      period: comp.status?.period,
      venue: comp.venue?.fullName,
      city: comp.venue?.address?.city,
      // Away @ Home order is standard for NBA
      competitors: [mapTeam(awayRaw, "away"), mapTeam(homeRaw, "home")],
      note: comp.notes?.[0]?.headline ?? comp.notes?.[0]?.text,
    });
  }

  return {
    sport: "basketball",
    leagueId: league.id,
    leagueName: league.name,
    date,
    fetchedAt: new Date().toISOString(),
    matches: sortUnifiedMatches(matches),
  };
}

export function mapBasketballStandings(
  raw: EspnStandingsRaw,
  league: LeagueConfig
): StandingsResponse {
  const conferences: NbaConferenceStandings[] = [];

  for (const child of raw.children ?? []) {
    const isEast =
      child.name?.toLowerCase().includes("east") ||
      child.abbreviation?.toLowerCase().includes("east");

    const entries = child.standings?.entries ?? [];
    const mapped = entries.map((entry, idx) => {
      const stats = entry.stats;
      const playoffSeed = Number(getStat(stats, "playoffSeed")?.value) || 99;
      const wins = Number(getStat(stats, "wins")?.value) || 0;
      const losses = Number(getStat(stats, "losses")?.value) || 0;
      const winPctNum = Number(getStat(stats, "winPercent")?.value) || 0;
      const winPct =
        getStat(stats, "winPercent")?.displayValue ?? winPctNum.toFixed(3);
      const gamesBehind = getStat(stats, "gamesBehind")?.displayValue ?? "-";
      const streak = getStat(stats, "streak")?.displayValue ?? "-";
      const homeRecord = getStat(stats, "Home")?.displayValue ?? "-";
      const roadRecord = getStat(stats, "Road")?.displayValue ?? "-";
      const lastTen = getStat(stats, "Last Ten Games")?.displayValue ?? "-";
      const diffVal = Number(getStat(stats, "differential")?.value);
      const pointDiff =
        getStat(stats, "differential")?.displayValue ??
        (Number.isFinite(diffVal) ? (diffVal > 0 ? `+${diffVal.toFixed(1)}` : diffVal.toFixed(1)) : "0.0");

      return {
        seed: playoffSeed,
        winPctNum,
        wins,
        row: {
          rank: idx + 1,
          teamId: entry.team?.id ?? String(idx),
          teamName: entry.team?.displayName ?? entry.team?.name ?? "Équipe",
          shortName: entry.team?.shortDisplayName ?? entry.team?.name ?? "Équipe",
          abbreviation: entry.team?.abbreviation ?? "NBA",
          logo: getTeamLogo(entry.team),
          wins,
          losses,
          winPct,
          gamesBehind,
          streak,
          homeRecord,
          roadRecord,
          lastTen,
          pointDiff,
          zone: "eliminated" as const,
        },
      };
    });

    // Sort properly by playoffSeed ascending, then winPct descending, then wins descending
    mapped.sort((a, b) => {
      if (a.seed !== b.seed) return a.seed - b.seed;
      if (b.winPctNum !== a.winPctNum) return b.winPctNum - a.winPctNum;
      return b.wins - a.wins;
    });

    const rows: NbaStandingRow[] = mapped.map((item, index) => {
      const rank = index + 1;
      const zone =
        rank <= 6 ? "playoffs" : rank <= 10 ? "playin" : "eliminated";
      return {
        ...item.row,
        rank,
        zone,
      };
    });

    conferences.push({
      id: isEast ? "east" : "west",
      name: isEast ? "Conférence Est" : "Conférence Ouest",
      rows,
    });
  }

  conferences.sort((a, b) => (a.id === "east" ? -1 : b.id === "east" ? 1 : 0));

  return {
    sport: "basketball",
    leagueId: league.id,
    leagueName: league.name,
    seasonName: raw.season?.displayName ?? raw.season?.name,
    fetchedAt: new Date().toISOString(),
    conferences,
  };
}

// ---------- Tennis (ATP & WTA) Mappers ----------

function translateTennisRound(round?: string): string | undefined {
  if (!round) return undefined;
  const r = round.trim();
  const map: Record<string, string> = {
    Final: "Finale",
    Semifinal: "Demi-finale",
    Semifinals: "Demi-finale",
    Quarterfinal: "Quart de finale",
    Quarterfinals: "Quart de finale",
    "Round of 16": "8e de finale",
    "Round of 32": "16e de finale",
    "Round of 64": "32e de finale",
    "Round of 128": "1er tour",
    "1st Round": "1er tour",
    "2nd Round": "2e tour",
    "3rd Round": "3e tour",
    "4th Round": "4e tour",
    "First Round": "1er tour",
    "Second Round": "2e tour",
    "Third Round": "3e tour",
    "Fourth Round": "4e tour",
    "Group Stage": "Phase de groupes",
    "Round Robin": "Phase de groupes",
    Qualifying: "Qualifications",
  };
  return map[r] ?? r;
}

function translateTennisGrouping(name?: string): string {
  if (!name) return "Simple";
  const lower = name.toLowerCase();
  if (lower.includes("men's singles")) return "Simple Messieurs";
  if (lower.includes("women's singles")) return "Simple Dames";
  if (lower.includes("men's doubles")) return "Double Messieurs";
  if (lower.includes("women's doubles")) return "Double Dames";
  if (lower.includes("mixed doubles")) return "Double Mixte";
  return name;
}

function formatTennisStatus(status?: EspnStatus): {
  state: MatchState;
  label: string;
  detail: string;
} {
  const state = mapMatchState(status);
  const typeName = status?.type?.name ?? "";
  const period = status?.period;

  if (state === "live") {
    const setLabel = period && period > 0 ? `Set ${period}` : "En direct";
    return { state, label: setLabel, detail: status?.type?.shortDetail ?? "En cours" };
  }

  if (state === "finished") {
    if (typeName.includes("RETIRED")) {
      return { state, label: "Abandon", detail: "Terminé (Abandon)" };
    }
    if (typeName.includes("WALKOVER")) {
      return { state, label: "Forfait", detail: "Walkover" };
    }
    return { state, label: "Terminé", detail: "Final" };
  }

  if (typeName === "STATUS_POSTPONED" || typeName === "STATUS_SUSPENDED") {
    return { state, label: "Suspendu", detail: status?.type?.description ?? "Suspendu" };
  }

  return { state, label: "À venir", detail: status?.type?.shortDetail ?? "Programmé" };
}

function extractTennisFlag(
  athlete?: EspnAthlete
): { url?: string; alt?: string } {
  if (!athlete?.flag) return {};
  if (typeof athlete.flag === "string") {
    return { url: athlete.flag, alt: athlete.flagAltText ?? athlete.citizenshipCountry };
  }
  return { url: athlete.flag.href, alt: athlete.flag.alt };
}

function mapTennisCompetitor(
  c: EspnCompetitor | undefined,
  side: "home" | "away",
  isLive: boolean
): UnifiedCompetitor {
  if (!c) return createPlaceholderCompetitor(side);

  const athlete = c.athlete ?? c.roster?.athletes?.[0];
  const isDoubles = Boolean(c.roster && !c.athlete);

  const name = isDoubles
    ? c.roster?.displayName ?? c.roster?.shortDisplayName ?? "Paire TBD"
    : athlete?.displayName ?? athlete?.fullName ?? "À déterminer";

  const shortName = isDoubles
    ? c.roster?.shortDisplayName ?? name
    : athlete?.shortName ?? athlete?.shortname ?? name;

  const flag = extractTennisFlag(athlete);

  const setScores: TennisSetScore[] = (c.linescores ?? []).map((ls) => ({
    games: Number(ls.value ?? 0),
    tiebreak: ls.tiebreak !== undefined ? Number(ls.tiebreak) : undefined,
    won: Boolean(ls.winner),
  }));

  const setsWon = setScores.filter((s) => s.won).length;
  const seedRaw = c.curatedRank?.current;
  const seed =
    seedRaw !== undefined && seedRaw > 0 && seedRaw < 999 ? seedRaw : undefined;

  return {
    id: c.id ?? athlete?.id ?? `${side}-${name}`,
    name,
    shortName,
    abbreviation: (flag.alt ?? shortName).slice(0, 3).toUpperCase(),
    homeAway: side,
    flagUrl: flag.url,
    flagAlt: flag.alt,
    score: String(setsWon),
    numericScore: setsWon,
    winner: Boolean(c.winner),
    seed,
    isServing: isLive ? Boolean(c.possession) : false,
    setScores,
  };
}

export function mapTennisScoreboard(
  raw: EspnScoreboardRaw,
  league: LeagueConfig,
  date?: string
): ScoreboardResponse {
  const tournaments: TennisTournament[] = [];
  const allMatches: UnifiedMatch[] = [];

  for (const ev of raw.events ?? []) {
    const tournamentId = ev.id ?? ev.name ?? "tournament";
    const tournamentName = ev.name ?? ev.shortName ?? "Tournoi";
    const tournamentVenue = ev.venue?.displayName ?? ev.venue?.fullName;
    const isMajor = Boolean(ev.major);

    const rawGroupings = Array.isArray(ev.groupings) ? ev.groupings : [];
    const groupings: TennisGrouping[] = [];

    for (const grp of rawGroupings) {
      const comps = Array.isArray(grp.competitions) ? grp.competitions : [];
      if (comps.length === 0) continue;

      const groupingSlug = grp.grouping?.slug ?? "singles";
      const groupingName = translateTennisGrouping(grp.grouping?.displayName);
      const groupMatches: UnifiedMatch[] = [];

      for (const comp of comps) {
        const competitors = comp.competitors ?? [];
        if (competitors.length === 0) continue;

        const sortedComps = [...competitors].sort(
          (a, b) => (a.order ?? 99) - (b.order ?? 99)
        );
        const statusInfo = formatTennisStatus(comp.status);
        const isLive = statusInfo.state === "live";

        const p1 = mapTennisCompetitor(sortedComps[0], "home", isLive);
        const p2 = mapTennisCompetitor(sortedComps[1], "away", isLive);

        const match: UnifiedMatch = {
          id: comp.id ?? `${tournamentId}-${groupMatches.length}`,
          sport: "tennis",
          leagueId: league.id,
          leagueName: league.name,
          leagueShortName: league.shortName,
          startTime: comp.startDate ?? comp.date ?? ev.date ?? new Date().toISOString(),
          state: statusInfo.state,
          statusLabel: statusInfo.label,
          statusDetail: statusInfo.detail,
          period: comp.status?.period,
          venue: comp.venue?.fullName ?? tournamentVenue,
          court: comp.venue?.court,
          tournamentId,
          tournamentName,
          isMajor,
          round: translateTennisRound(comp.round?.displayName),
          groupingName,
          competitors: [p1, p2],
          note: comp.notes?.[0]?.text,
        };

        groupMatches.push(match);
        allMatches.push(match);
      }

      if (groupMatches.length > 0) {
        groupings.push({
          slug: groupingSlug,
          name: groupingName,
          matches: sortUnifiedMatches(groupMatches),
        });
      }
    }

    const totalMatches = groupings.reduce((acc, g) => acc + g.matches.length, 0);
    const liveMatches = groupings.reduce(
      (acc, g) => acc + g.matches.filter((m) => m.state === "live").length,
      0
    );

    tournaments.push({
      id: tournamentId,
      name: tournamentName,
      startDate: ev.date ?? new Date().toISOString(),
      endDate: ev.endDate,
      venue: tournamentVenue,
      isMajor,
      groupings,
      totalMatches,
      liveMatches,
    });
  }

  return {
    sport: "tennis",
    leagueId: league.id,
    leagueName: league.name,
    date,
    fetchedAt: new Date().toISOString(),
    matches: sortUnifiedMatches(allMatches),
    tournaments,
  };
}

export function mapTennisRankings(
  raw: EspnRankingsRaw,
  league: LeagueConfig
): StandingsResponse {
  const firstRanking = raw.rankings?.[0];
  const ranks = (firstRanking?.ranks ?? []).slice(0, 100);

  const rankings: TennisRankingRow[] = ranks.map((entry, idx) => {
    const rank = Number(entry.current) || idx + 1;
    const previousRank = Number(entry.previous) || rank;
    const movement = previousRank > 0 ? previousRank - rank : 0;
    const trend: "up" | "down" | "same" =
      movement > 0 ? "up" : movement < 0 ? "down" : "same";

    const athlete = entry.athlete;
    const flag = extractTennisFlag(athlete);

    return {
      rank,
      previousRank,
      movement,
      trend,
      athleteId: athlete?.id ?? String(idx),
      name: athlete?.displayName ?? "Joueur",
      shortName: athlete?.shortname ?? athlete?.shortName ?? athlete?.displayName ?? "Joueur",
      countryCode: athlete?.citizenshipCountry ?? "",
      countryName: athlete?.flagAltText ?? flag.alt ?? athlete?.citizenshipCountry ?? "",
      flagUrl: flag.url,
      headshotUrl: athlete?.headshot,
      points: Math.round(Number(entry.points ?? 0)),
      age: athlete?.age,
    };
  });

  return {
    sport: "tennis",
    leagueId: league.id,
    leagueName: league.name,
    seasonName: `Classement Mondial ${league.badgeText} — Top 100`,
    fetchedAt: new Date().toISOString(),
    rankings,
  };
}

// ---------- Unified Client-Side Fetchers (Direct ESPN Public API) ----------

export async function fetchEspnScoreboard(
  league: LeagueConfig,
  dates?: string
): Promise<ScoreboardResponse> {
  const url = buildEspnScoreboardUrl(league, dates);
  const res = await fetch(url, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`ESPN scoreboard error (${res.status}) for ${league.id}`);
  }

  const raw = (await res.json()) as EspnScoreboardRaw;

  if (league.sport === "soccer") {
    return mapSoccerScoreboard(raw, league, dates);
  }
  if (league.sport === "basketball") {
    return mapBasketballScoreboard(raw, league, dates);
  }
  return mapTennisScoreboard(raw, league, dates);
}

export async function fetchEspnStandings(
  league: LeagueConfig
): Promise<StandingsResponse> {
  const url = buildEspnStandingsUrl(league);
  const res = await fetch(url, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`ESPN standings error (${res.status}) for ${league.id}`);
  }

  const raw = await res.json();

  if (league.sport === "soccer") {
    return mapSoccerStandings(raw as EspnStandingsRaw, league);
  }
  if (league.sport === "basketball") {
    return mapBasketballStandings(raw as EspnStandingsRaw, league);
  }
  return mapTennisRankings(raw as EspnRankingsRaw, league);
}

export async function fetchEspnFavoritesScoreboard(
  leagueIds: string[],
  dates?: string
): Promise<FavoritesScoreboardResponse> {
  const requestedIds =
    leagueIds.length > 0 ? leagueIds : DEFAULT_FAVORITE_LEAGUE_IDS;

  const uniqueLeagues: LeagueConfig[] = [];
  const seen = new Set<string>();
  for (const id of requestedIds) {
    if (seen.has(id)) continue;
    const found = getLeagueById(id);
    if (found) {
      seen.add(id);
      uniqueLeagues.push(found);
    }
  }

  const validDates =
    dates && /^\d{8}(-\d{8})?$/.test(dates) ? dates : undefined;

  const settled = await Promise.allSettled(
    uniqueLeagues.map((league) => fetchEspnScoreboard(league, validDates))
  );

  const leagues: ScoreboardResponse[] = [];
  for (const result of settled) {
    if (result.status === "fulfilled") {
      leagues.push(result.value);
    }
  }

  const totalLive = leagues.reduce(
    (sum, item) => sum + item.matches.filter((m) => m.state === "live").length,
    0
  );
  const totalMatches = leagues.reduce(
    (sum, item) => sum + item.matches.length,
    0
  );

  return {
    date: validDates,
    fetchedAt: new Date().toISOString(),
    leagues,
    totalLive,
    totalMatches,
  };
}
