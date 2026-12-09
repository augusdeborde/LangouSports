import { getLeagueById } from "@/config/leagues";
import {
  FavoriteTeamSnapshot,
  FavoriteTeamsSnapshotsResponse,
  LeagueConfig,
  LineupPlayer,
  MatchOutcome,
  MatchState,
  RosterPlayer,
  RosterPositionGroup,
  TeamDetailResponse,
  TeamLastLineup,
  TeamMatchItem,
  TeamRef,
  TeamStatItem,
} from "@/types/sports";

const ESPN_SITE_BASE = "https://site.api.espn.com/apis/site/v2/sports";
const ESPN_STANDINGS_BASE = "https://site.api.espn.com/apis/v2/sports";

const FETCH_OPTIONS: RequestInit = {
  cache: "no-store",
};

// ---------- Raw Partial ESPN Team Types ----------

interface RawStat {
  name?: string;
  value?: number;
  displayValue?: string;
  shortDisplayName?: string;
}

interface RawTeam {
  id?: string;
  displayName?: string;
  shortDisplayName?: string;
  name?: string;
  abbreviation?: string;
  color?: string;
  logo?: string;
  logos?: Array<{ href?: string }>;
  standingSummary?: string;
  recordSummary?: string;
  seasonSummary?: string;
  venue?: { fullName?: string };
  record?: {
    items?: Array<{
      description?: string;
      summary?: string;
      stats?: RawStat[];
    }>;
  };
  nextEvent?: RawScheduleEvent[];
}

interface RawStandingsPayload {
  children?: Array<{
    standings?: {
      entries?: Array<{
        team?: RawTeam;
        stats?: RawStat[];
      }>;
    };
  }>;
  standings?: {
    entries?: Array<{
      team?: RawTeam;
      stats?: RawStat[];
    }>;
  };
}

interface RawScoreField {
  value?: number;
  displayValue?: string;
}

interface RawScheduleCompetitor {
  id?: string;
  homeAway?: "home" | "away";
  winner?: boolean;
  score?: RawScoreField | string | number;
  team?: RawTeam;
}

interface RawScheduleEvent {
  id?: string;
  date?: string;
  name?: string;
  league?: { name?: string; shortName?: string };
  competitions?: Array<{
    id?: string;
    date?: string;
    venue?: { fullName?: string };
    status?: {
      displayClock?: string;
      period?: number;
      type?: {
        name?: string;
        state?: "pre" | "in" | "post";
        completed?: boolean;
        shortDetail?: string;
      };
    };
    competitors?: RawScheduleCompetitor[];
  }>;
}

interface RawRosterAthlete {
  id?: string;
  displayName?: string;
  shortName?: string;
  jersey?: string;
  age?: number;
  displayHeight?: string;
  citizenship?: string;
  flag?: { href?: string };
  headshot?: { href?: string };
  position?: { abbreviation?: string; displayName?: string; name?: string };
  statistics?: {
    splits?: {
      categories?: Array<{
        name?: string;
        stats?: RawStat[];
      }>;
    };
  };
}

interface RawSoccerSummaryRosterEntry {
  starter?: boolean;
  subbedIn?: boolean;
  subbedOut?: boolean;
  jersey?: string;
  formationPlace?: string;
  position?: { abbreviation?: string; displayName?: string };
  athlete?: {
    id?: string;
    displayName?: string;
    shortName?: string;
    flag?: { href?: string };
  };
  stats?: RawStat[];
}

interface RawSoccerSummary {
  rosters?: Array<{
    team?: { id?: string; displayName?: string };
    formation?: string;
    roster?: RawSoccerSummaryRosterEntry[];
  }>;
}

interface RawNbaSummary {
  boxscore?: {
    players?: Array<{
      team?: { id?: string; displayName?: string };
      statistics?: Array<{
        names?: string[];
        keys?: string[];
        athletes?: Array<{
          starter?: boolean;
          didNotPlay?: boolean;
          athlete?: {
            id?: string;
            displayName?: string;
            shortName?: string;
            jersey?: string;
            position?: { abbreviation?: string; displayName?: string };
            headshot?: { href?: string };
          };
          stats?: string[];
        }>;
      }>;
    }>;
  };
}

interface RawTeamStatistics {
  results?: {
    stats?: {
      categories?: Array<{
        name?: string;
        stats?: RawStat[];
      }>;
    };
  };
}

// ---------- Helpers ----------

async function safeFetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, FETCH_OPTIONS);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function getLogo(team?: RawTeam): string | undefined {
  if (!team) return undefined;
  return team.logo ?? team.logos?.[0]?.href;
}

function extractScore(score?: RawScoreField | string | number): {
  display: string;
  numeric: number;
} {
  if (score === undefined || score === null) {
    return { display: "0", numeric: 0 };
  }
  if (typeof score === "number") {
    return { display: String(score), numeric: score };
  }
  if (typeof score === "string") {
    return { display: score, numeric: Number(score) || 0 };
  }
  const numeric = Number(score.value ?? score.displayValue ?? 0) || 0;
  const display = score.displayValue ?? String(numeric);
  return { display, numeric };
}

function findStat(stats: RawStat[] | undefined, name: string): RawStat | undefined {
  return stats?.find((s) => s.name === name);
}

function mapPositionGroup(
  sport: "soccer" | "basketball",
  abbr?: string,
  full?: string
): RosterPositionGroup {
  const code = (abbr ?? "").toUpperCase();
  const text = (full ?? "").toLowerCase();

  if (sport === "soccer") {
    if (code === "G" || code === "GK" || text.includes("goal")) return "GK";
    if (
      code === "D" ||
      code.includes("D") ||
      code.includes("B") ||
      text.includes("defend") ||
      text.includes("back")
    ) {
      return "DEF";
    }
    if (code === "M" || code.includes("M") || text.includes("midfield")) {
      return "MID";
    }
    if (
      code === "F" ||
      code.includes("F") ||
      code.includes("W") ||
      code.includes("S") ||
      text.includes("forward") ||
      text.includes("striker") ||
      text.includes("wing")
    ) {
      return "FWD";
    }
    return "OTHER";
  }

  if (code.includes("G") || text.includes("guard")) return "G";
  if (code.includes("C") || text.includes("center")) return "C";
  if (code.includes("F") || text.includes("forward")) return "F";
  return "OTHER";
}

function mapScheduleEvent(
  ev: RawScheduleEvent,
  teamId: string,
  leagueName: string
): TeamMatchItem | null {
  const comp = ev.competitions?.[0];
  if (!comp?.competitors || comp.competitors.length < 2) return null;

  const selfComp = comp.competitors.find(
    (c) => c.id === teamId || c.team?.id === teamId
  );
  const oppComp = comp.competitors.find(
    (c) => c.id !== teamId && c.team?.id !== teamId
  );
  if (!selfComp || !oppComp) return null;

  const rawState = comp.status?.type?.state;
  const state: MatchState =
    rawState === "in"
      ? "live"
      : rawState === "post" || comp.status?.type?.completed
        ? "finished"
        : "upcoming";

  const selfScore = extractScore(selfComp.score);
  const oppScore = extractScore(oppComp.score);

  let outcome: MatchOutcome | undefined;
  if (state === "finished") {
    if (selfComp.winner || selfScore.numeric > oppScore.numeric) outcome = "W";
    else if (oppComp.winner || selfScore.numeric < oppScore.numeric)
      outcome = "L";
    else outcome = "D";
  }

  let statusLabel = "À venir";
  if (state === "live") {
    statusLabel =
      comp.status?.type?.name === "STATUS_HALFTIME"
        ? "MT"
        : comp.status?.displayClock || "LIVE";
  } else if (state === "finished") {
    statusLabel = "Terminé";
  }

  return {
    id: comp.id ?? ev.id ?? `${teamId}-${ev.date}`,
    date: comp.date ?? ev.date ?? new Date().toISOString(),
    state,
    statusLabel,
    isHome: selfComp.homeAway === "home",
    teamScore: state === "upcoming" ? undefined : selfScore.display,
    opponentScore: state === "upcoming" ? undefined : oppScore.display,
    outcome,
    opponent: {
      id: oppComp.team?.id ?? oppComp.id ?? "opp",
      name: oppComp.team?.displayName ?? oppComp.team?.name ?? "Adversaire",
      shortName:
        oppComp.team?.shortDisplayName ??
        oppComp.team?.displayName ??
        "Adversaire",
      abbreviation: oppComp.team?.abbreviation ?? "ADV",
      logo: getLogo(oppComp.team),
    },
    competitionName: ev.league?.shortName ?? ev.league?.name ?? leagueName,
    venue: comp.venue?.fullName,
  };
}

function findTeamStatsInStandings(
  standingsRaw: RawStandingsPayload | null,
  teamId: string
): RawStat[] | undefined {
  if (!standingsRaw) return undefined;
  const allEntries = [
    ...(standingsRaw.standings?.entries ?? []),
    ...(standingsRaw.children?.flatMap((c) => c.standings?.entries ?? []) ?? []),
  ];
  return allEntries.find((e) => e.team?.id === teamId)?.stats;
}

function computeHomeAwaySplitsFromMatches(
  matches: TeamMatchItem[],
  sport: "soccer" | "basketball"
): { home: string; away: string } {
  let hW = 0,
    hD = 0,
    hL = 0,
    aW = 0,
    aD = 0,
    aL = 0;

  for (const m of matches) {
    if (m.state !== "finished" || !m.outcome) continue;
    if (m.isHome) {
      if (m.outcome === "W") hW++;
      else if (m.outcome === "D") hD++;
      else hL++;
    } else {
      if (m.outcome === "W") aW++;
      else if (m.outcome === "D") aD++;
      else aL++;
    }
  }

  if (sport === "basketball") {
    return { home: `${hW}-${hL}`, away: `${aW}-${aL}` };
  }
  return {
    home: `${hW}V ${hD}N ${hL}D`,
    away: `${aW}V ${aD}N ${aL}D`,
  };
}

function buildSoccerSeasonStats(
  recordStats: RawStat[] | undefined,
  completedMatches: TeamMatchItem[]
): { stats: TeamStatItem[]; recordSummary?: string } {
  if (!recordStats || recordStats.length === 0) {
    return { stats: [] };
  }

  const played = Math.round(Number(findStat(recordStats, "gamesPlayed")?.value ?? 0));
  const wins = Math.round(Number(findStat(recordStats, "wins")?.value ?? 0));
  const ties = Math.round(Number(findStat(recordStats, "ties")?.value ?? 0));
  const losses = Math.round(Number(findStat(recordStats, "losses")?.value ?? 0));
  const points = Math.round(Number(findStat(recordStats, "points")?.value ?? 0));
  const gf = Math.round(Number(findStat(recordStats, "pointsFor")?.value ?? 0));
  const ga = Math.round(Number(findStat(recordStats, "pointsAgainst")?.value ?? 0));
  const diff = Math.round(
    Number(findStat(recordStats, "pointDifferential")?.value ?? gf - ga)
  );

  const splits = computeHomeAwaySplitsFromMatches(completedMatches, "soccer");

  const avgGf = played > 0 ? (gf / played).toFixed(2) : "0.00";
  const avgGa = played > 0 ? (ga / played).toFixed(2) : "0.00";
  const winRate = played > 0 ? `${Math.round((wins / played) * 100)}%` : "0%";

  const stats: TeamStatItem[] = [
    { label: "Points", value: String(points), subtext: `${played} matchs joués` },
    {
      label: "Bilan (V-N-D)",
      value: `${wins}-${ties}-${losses}`,
      subtext: `${winRate} de victoires`,
    },
    {
      label: "Buts marqués",
      value: String(gf),
      subtext: `${avgGf} / match`,
      tone: "positive",
    },
    {
      label: "Buts encaissés",
      value: String(ga),
      subtext: `${avgGa} / match`,
    },
    {
      label: "Différence",
      value: diff > 0 ? `+${diff}` : String(diff),
      subtext: "Buts pour / contre",
      tone: diff > 0 ? "positive" : diff < 0 ? "negative" : "neutral",
    },
    {
      label: "Domicile",
      value: splits.home,
      subtext: "Bilan à domicile",
    },
    {
      label: "Extérieur",
      value: splits.away,
      subtext: "Bilan à l'extérieur",
    },
  ];

  return {
    stats,
    recordSummary: `${wins}V - ${ties}N - ${losses}D • ${points} pts`,
  };
}

function buildNbaSeasonStats(
  recordStats: RawStat[] | undefined,
  teamStatsRaw: RawTeamStatistics | null
): { stats: TeamStatItem[]; recordSummary?: string } {
  const wins = Math.round(Number(findStat(recordStats, "wins")?.value ?? 0));
  const losses = Math.round(Number(findStat(recordStats, "losses")?.value ?? 0));
  const played = Math.round(
    Number(findStat(recordStats, "gamesPlayed")?.value ?? wins + losses)
  );
  const winPct =
    played > 0 ? `.${String(Math.round((wins / played) * 1000)).padStart(3, "0")}` : ".000";
  const ppg = Number(findStat(recordStats, "avgPointsFor")?.value ?? 0);
  const oppg = Number(findStat(recordStats, "avgPointsAgainst")?.value ?? 0);
  const diff = Number(findStat(recordStats, "differential")?.value ?? ppg - oppg);
  const seed = Math.round(Number(findStat(recordStats, "playoffSeed")?.value ?? 0));

  const allCategoryStats =
    teamStatsRaw?.results?.stats?.categories?.flatMap((c) => c.stats ?? []) ?? [];

  const getTeamStatVal = (name: string) =>
    allCategoryStats.find((s) => s.name === name)?.displayValue;

  const avgReb = getTeamStatVal("avgRebounds");
  const avgAst = getTeamStatVal("avgAssists");
  const fgPct = getTeamStatVal("fieldGoalPct");
  const threePct = getTeamStatVal("threePointFieldGoalPct");
  const avgStl = getTeamStatVal("avgSteals");
  const avgBlk = getTeamStatVal("avgBlocks");

  const stats: TeamStatItem[] = [
    {
      label: "Bilan NBA",
      value: `${wins}-${losses}`,
      subtext: `${winPct} (${seed > 0 ? `#${seed} Conf.` : `${played} MJ`})`,
    },
    {
      label: "Points / match",
      value: ppg > 0 ? ppg.toFixed(1) : "–",
      subtext: "Attaque (PPG)",
      tone: "positive",
    },
    {
      label: "Pts encaissés",
      value: oppg > 0 ? oppg.toFixed(1) : "–",
      subtext: "Défense (OPP PPG)",
    },
    {
      label: "Différentiel",
      value: `${diff > 0 ? "+" : ""}${diff.toFixed(1)}`,
      subtext: "Écart moyen / match",
      tone: diff > 0 ? "positive" : diff < 0 ? "negative" : "neutral",
    },
  ];

  if (avgReb) {
    stats.push({ label: "Rebonds / match", value: avgReb, subtext: "Total équipe" });
  }
  if (avgAst) {
    stats.push({ label: "Passes / match", value: avgAst, subtext: "Assists" });
  }
  if (fgPct) {
    stats.push({
      label: "Adresse tir (FG%)",
      value: `${fgPct}%`,
      subtext: threePct ? `3 pts : ${threePct}%` : "Pourcentage tirs",
    });
  }
  if (avgStl || avgBlk) {
    stats.push({
      label: "Int. / Contres",
      value: `${avgStl ?? "–"} / ${avgBlk ?? "–"}`,
      subtext: "Par match",
    });
  }

  return {
    stats,
    recordSummary: `${wins}V - ${losses}D (${winPct})`,
  };
}

function mapSoccerLineup(
  summary: RawSoccerSummary | null,
  teamId: string,
  lastMatch: TeamMatchItem
): TeamLastLineup | undefined {
  const teamRoster = summary?.rosters?.find((r) => r.team?.id === teamId);
  if (!teamRoster?.roster || teamRoster.roster.length === 0) return undefined;

  const mapPlayer = (entry: RawSoccerSummaryRosterEntry): LineupPlayer => {
    const goals = Number(
      entry.stats?.find((s) => s.name === "totalGoals")?.value ?? 0
    );
    const assists = Number(
      entry.stats?.find((s) => s.name === "goalAssists")?.value ?? 0
    );
    const yellow = Number(
      entry.stats?.find((s) => s.name === "yellowCards")?.value ?? 0
    );
    const red = Number(
      entry.stats?.find((s) => s.name === "redCards")?.value ?? 0
    );

    const playerStats: Array<{ label: string; value: string }> = [];
    if (goals > 0) playerStats.push({ label: "Buts", value: `${goals}⚽` });
    if (assists > 0) playerStats.push({ label: "Passes", value: `${assists}🅰️` });
    if (yellow > 0) playerStats.push({ label: "Carton", value: "🟨" });
    if (red > 0) playerStats.push({ label: "Carton", value: "🟥" });

    return {
      id: entry.athlete?.id ?? `${entry.jersey}-${entry.athlete?.displayName}`,
      name: entry.athlete?.displayName ?? "Joueur",
      shortName: entry.athlete?.shortName ?? entry.athlete?.displayName ?? "Joueur",
      jersey: entry.jersey,
      position: entry.position?.abbreviation ?? "",
      positionFull: entry.position?.displayName,
      starter: Boolean(entry.starter),
      subbedIn: Boolean(entry.subbedIn),
      subbedOut: Boolean(entry.subbedOut),
      formationPlace: entry.formationPlace
        ? Number(entry.formationPlace)
        : undefined,
      flagUrl: entry.athlete?.flag?.href,
      stats: playerStats.length > 0 ? playerStats : undefined,
    };
  };

  const starters = teamRoster.roster
    .filter((p) => p.starter)
    .map(mapPlayer)
    .sort((a, b) => (a.formationPlace ?? 99) - (b.formationPlace ?? 99));

  const substitutes = teamRoster.roster
    .filter((p) => !p.starter)
    .map(mapPlayer);

  const scoreLine = `${lastMatch.teamScore ?? "0"} - ${lastMatch.opponentScore ?? "0"}`;

  return {
    matchId: lastMatch.id,
    matchDate: lastMatch.date,
    opponentName: lastMatch.opponent.shortName,
    scoreLine,
    formation: teamRoster.formation,
    starters,
    substitutes,
  };
}

function mapNbaLineup(
  summary: RawNbaSummary | null,
  teamId: string,
  lastMatch: TeamMatchItem
): TeamLastLineup | undefined {
  const teamBlock = summary?.boxscore?.players?.find(
    (p) => p.team?.id === teamId
  );
  const statGroup = teamBlock?.statistics?.[0];
  if (!statGroup?.athletes || statGroup.athletes.length === 0) return undefined;

  const keys = statGroup.keys ?? statGroup.names ?? [];
  const minIdx = keys.findIndex((k) => k.toLowerCase().includes("min"));
  const ptsIdx = keys.findIndex((k) => k.toLowerCase().includes("point") || k === "PTS");
  const rebIdx = keys.findIndex((k) => k.toLowerCase().includes("rebound") || k === "REB");
  const astIdx = keys.findIndex((k) => k.toLowerCase().includes("assist") || k === "AST");

  const mapped: LineupPlayer[] = statGroup.athletes
    .filter((a) => !a.didNotPlay && a.athlete)
    .map((entry) => {
      const vals = entry.stats ?? [];
      const playerStats: Array<{ label: string; value: string }> = [];
      if (ptsIdx >= 0 && vals[ptsIdx])
        playerStats.push({ label: "PTS", value: vals[ptsIdx] });
      if (rebIdx >= 0 && vals[rebIdx])
        playerStats.push({ label: "REB", value: vals[rebIdx] });
      if (astIdx >= 0 && vals[astIdx])
        playerStats.push({ label: "AST", value: vals[astIdx] });
      if (minIdx >= 0 && vals[minIdx])
        playerStats.push({ label: "MIN", value: `${vals[minIdx]}'` });

      return {
        id: entry.athlete?.id ?? entry.athlete?.displayName ?? "nba-player",
        name: entry.athlete?.displayName ?? "Joueur",
        shortName: entry.athlete?.shortName ?? entry.athlete?.displayName ?? "Joueur",
        jersey: entry.athlete?.jersey,
        position: entry.athlete?.position?.abbreviation ?? "",
        positionFull: entry.athlete?.position?.displayName,
        starter: Boolean(entry.starter),
        headshot: entry.athlete?.headshot?.href,
        stats: playerStats,
      };
    });

  const starters = mapped.filter((p) => p.starter);
  const substitutes = mapped.filter((p) => !p.starter);
  const scoreLine = `${lastMatch.teamScore ?? "0"} - ${lastMatch.opponentScore ?? "0"}`;

  return {
    matchId: lastMatch.id,
    matchDate: lastMatch.date,
    opponentName: lastMatch.opponent.shortName,
    scoreLine,
    formation: "5 Majeur",
    starters,
    substitutes,
  };
}

function mapRoster(
  athletes: RawRosterAthlete[] | undefined,
  sport: "soccer" | "basketball"
): RosterPlayer[] {
  if (!athletes || athletes.length === 0) return [];

  const orderMap: Record<RosterPositionGroup, number> = {
    GK: 0,
    DEF: 1,
    MID: 2,
    FWD: 3,
    G: 0,
    F: 1,
    C: 2,
    OTHER: 9,
  };

  return athletes
    .map((a): RosterPlayer => {
      const allStats =
        a.statistics?.splits?.categories?.flatMap((c) => c.stats ?? []) ?? [];
      const appearances = findStat(allStats, "appearances")?.value;
      const goals = findStat(allStats, "totalGoals")?.value;
      const assists = findStat(allStats, "goalAssists")?.value;

      return {
        id: a.id ?? a.displayName ?? "player",
        name: a.displayName ?? "Joueur",
        shortName: a.shortName ?? a.displayName ?? "Joueur",
        jersey: a.jersey,
        position: a.position?.abbreviation ?? a.position?.displayName ?? "–",
        positionGroup: mapPositionGroup(
          sport,
          a.position?.abbreviation,
          a.position?.displayName
        ),
        age: a.age,
        height: a.displayHeight,
        citizenship: a.citizenship,
        flagUrl: a.flag?.href,
        headshot: a.headshot?.href,
        appearances: appearances !== undefined ? Math.round(appearances) : undefined,
        goals: goals !== undefined ? Math.round(goals) : undefined,
        assists: assists !== undefined ? Math.round(assists) : undefined,
      };
    })
    .sort((a, b) => {
      const gDiff = orderMap[a.positionGroup] - orderMap[b.positionGroup];
      if (gDiff !== 0) return gDiff;
      return (Number(a.jersey) || 999) - (Number(b.jersey) || 999);
    });
}

// ---------- Main Client-Side Fetchers (100% CORS-compatible ESPN endpoints) ----------

export async function fetchEspnTeamDetail(
  league: LeagueConfig,
  teamId: string
): Promise<TeamDetailResponse> {
  if (league.sport === "tennis") {
    throw new Error(
      "Les fiches clubs ne sont disponibles que pour le Football et la NBA."
    );
  }

  const base = `${ESPN_SITE_BASE}/${league.sport}/${league.slug}`;
  const standingsUrl = `${ESPN_STANDINGS_BASE}/${league.sport}/${league.slug}/standings`;

  // Note: ESPN's /teams/{id} endpoint omits CORS headers in browser requests,
  // whereas /teams/{id}/schedule, /roster, /statistics, /summary and /standings
  // all return Access-Control-Allow-Origin: * and include full team metadata.
  const [scheduleRaw, fixturesRaw, rosterRaw, standingsRaw, statsRaw] =
    await Promise.all([
      safeFetchJson<{ team?: RawTeam; events?: RawScheduleEvent[] }>(
        `${base}/teams/${teamId}/schedule`
      ),
      league.sport === "soccer"
        ? safeFetchJson<{ team?: RawTeam; events?: RawScheduleEvent[] }>(
            `${base}/teams/${teamId}/schedule?fixture=true`
          )
        : Promise.resolve(null),
      safeFetchJson<{ team?: RawTeam; athletes?: RawRosterAthlete[] }>(
        `${base}/teams/${teamId}/roster`
      ),
      safeFetchJson<RawStandingsPayload>(standingsUrl),
      league.sport === "basketball"
        ? safeFetchJson<RawTeamStatistics & { team?: RawTeam }>(
            `${base}/teams/${teamId}/statistics`
          )
        : Promise.resolve(null),
    ]);

  const team =
    scheduleRaw?.team ??
    rosterRaw?.team ??
    fixturesRaw?.team ??
    statsRaw?.team;

  if (!team) {
    throw new Error(`Club introuvable (${league.id} / ${teamId})`);
  }

  // Merge schedule + fixtures & deduplicate by match id
  const rawEventsMap = new Map<string, RawScheduleEvent>();
  for (const ev of [
    ...(scheduleRaw?.events ?? []),
    ...(fixturesRaw?.events ?? []),
  ]) {
    if (ev.id && !rawEventsMap.has(ev.id)) {
      rawEventsMap.set(ev.id, ev);
    }
  }

  const mappedMatches = Array.from(rawEventsMap.values())
    .map((ev) => mapScheduleEvent(ev, teamId, league.shortName))
    .filter((m): m is TeamMatchItem => m !== null);

  const allCompletedMatches = mappedMatches
    .filter((m) => m.state === "finished" || m.state === "live")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const recentMatches = allCompletedMatches.slice(0, 10);

  const upcomingMatches = mappedMatches
    .filter((m) => m.state === "upcoming")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 6);

  const form: MatchOutcome[] = recentMatches
    .filter((m) => m.state === "finished" && m.outcome)
    .slice(0, 5)
    .map((m) => m.outcome as MatchOutcome)
    .reverse();

  // Fetch lineup from the latest finished/live match
  let lastLineup: TeamLastLineup | undefined;
  const latestPlayed = recentMatches[0];
  if (latestPlayed) {
    if (league.sport === "soccer") {
      const summary = await safeFetchJson<RawSoccerSummary>(
        `${base}/summary?event=${latestPlayed.id}`
      );
      lastLineup = mapSoccerLineup(summary, teamId, latestPlayed);
    } else {
      const summary = await safeFetchJson<RawNbaSummary>(
        `${base}/summary?event=${latestPlayed.id}`
      );
      lastLineup = mapNbaLineup(summary, teamId, latestPlayed);
    }
  }

  const standingsStats = findTeamStatsInStandings(standingsRaw, teamId);
  const { stats: seasonStats, recordSummary } =
    league.sport === "soccer"
      ? buildSoccerSeasonStats(standingsStats, allCompletedMatches)
      : buildNbaSeasonStats(standingsStats, statsRaw);

  return {
    sport: league.sport,
    leagueId: league.id,
    leagueName: league.name,
    teamId,
    name: team.displayName ?? team.name ?? "Club",
    shortName: team.shortDisplayName ?? team.name ?? team.displayName ?? "Club",
    abbreviation: team.abbreviation ?? "CLB",
    logo: getLogo(team),
    color: team.color ? `#${team.color.replace(/^#/, "")}` : undefined,
    standingSummary: team.standingSummary,
    recordSummary: recordSummary ?? team.recordSummary,
    venue: team.venue?.fullName,
    form,
    seasonStats,
    recentMatches,
    upcomingMatches,
    lastLineup,
    roster: mapRoster(rosterRaw?.athletes, league.sport),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchFavoriteTeamSnapshot(
  league: LeagueConfig,
  teamId: string
): Promise<FavoriteTeamSnapshot | null> {
  if (league.sport === "tennis") return null;

  const base = `${ESPN_SITE_BASE}/${league.sport}/${league.slug}`;
  const [scheduleRaw, fixturesRaw] = await Promise.all([
    safeFetchJson<{ team?: RawTeam; events?: RawScheduleEvent[] }>(
      `${base}/teams/${teamId}/schedule`
    ),
    league.sport === "soccer"
      ? safeFetchJson<{ team?: RawTeam; events?: RawScheduleEvent[] }>(
          `${base}/teams/${teamId}/schedule?fixture=true`
        )
      : Promise.resolve(null),
  ]);

  const team = scheduleRaw?.team ?? fixturesRaw?.team;
  if (!team) return null;

  const rawEventsMap = new Map<string, RawScheduleEvent>();
  for (const ev of [
    ...(scheduleRaw?.events ?? []),
    ...(fixturesRaw?.events ?? []),
  ]) {
    if (ev.id && !rawEventsMap.has(ev.id)) {
      rawEventsMap.set(ev.id, ev);
    }
  }

  const mapped = Array.from(rawEventsMap.values())
    .map((ev) => mapScheduleEvent(ev, teamId, league.shortName))
    .filter((m): m is TeamMatchItem => m !== null);

  const liveMatch = mapped.find((m) => m.state === "live");
  const finished = mapped
    .filter((m) => m.state === "finished")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const upcoming = mapped
    .filter((m) => m.state === "upcoming")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const form: MatchOutcome[] = finished
    .slice(0, 5)
    .map((m) => m.outcome)
    .filter((o): o is MatchOutcome => Boolean(o))
    .reverse();

  const teamRef: TeamRef = {
    sport: league.sport,
    leagueId: league.id,
    teamId,
    name: team.displayName ?? team.name ?? "Club",
    shortName: team.shortDisplayName ?? team.name ?? team.displayName ?? "Club",
    abbreviation: team.abbreviation ?? "CLB",
    logo: getLogo(team),
    color: team.color ? `#${team.color.replace(/^#/, "")}` : undefined,
  };

  return {
    team: teamRef,
    leagueName: league.shortName,
    standingSummary: team.standingSummary,
    recordSummary: team.recordSummary,
    form,
    liveMatch,
    lastMatch: finished[0],
    nextMatch: upcoming[0],
  };
}

export async function fetchFavoriteTeamsSnapshots(
  favoriteTeams: TeamRef[]
): Promise<FavoriteTeamsSnapshotsResponse> {
  const unique: Array<{ league: LeagueConfig; teamId: string }> = [];
  const seen = new Set<string>();

  for (const item of favoriteTeams.slice(0, 12)) {
    if (!item.leagueId || !item.teamId) continue;
    const key = `${item.leagueId}:${item.teamId}`;
    if (seen.has(key)) continue;
    const league = getLeagueById(item.leagueId);
    if (!league || league.sport === "tennis") continue;
    seen.add(key);
    unique.push({ league, teamId: item.teamId });
  }

  const settled = await Promise.allSettled(
    unique.map(({ league, teamId }) =>
      fetchFavoriteTeamSnapshot(league, teamId)
    )
  );

  const teams: FavoriteTeamSnapshot[] = [];
  for (const res of settled) {
    if (res.status === "fulfilled" && res.value) {
      teams.push(res.value);
    }
  }

  return {
    fetchedAt: new Date().toISOString(),
    teams,
  };
}
