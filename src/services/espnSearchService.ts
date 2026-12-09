import { LEAGUES, getLeagueById } from "@/config/leagues";
import {
  GlobalSearchResults,
  LeagueConfig,
  MatchOutcome,
  PlayerDetailResponse,
  PlayerRecentGame,
  PlayerStatSplit,
  SearchClubResult,
  SearchPlayerResult,
  SportType,
  TeamSportType,
} from "@/types/sports";

const ESPN_SEARCH_URL = "https://site.api.espn.com/apis/search/v2";
const ESPN_WEB_COMMON_BASE = "https://site.web.api.espn.com/apis/common/v3/sports";
const ESPN_SITE_BASE = "https://site.api.espn.com/apis/site/v2/sports";

const SUPPORTED_CLUB_LEAGUES = new Set([
  "fra.1",
  "eng.1",
  "esp.1",
  "ita.1",
  "ger.1",
  "uefa.champions",
  "uefa.europa",
  "uefa.europa.conf",
  "nba",
]);

const ALIAS_EXPANSIONS: Record<string, string> = {
  psg: "paris saint-germain",
  om: "marseille",
  ol: "lyon",
  asse: "saint-etienne",
  barca: "barcelona",
  "barça": "barcelona",
  real: "real madrid",
  city: "manchester city",
  united: "manchester united",
  juve: "juventus",
  inter: "inter milan",
  bayern: "bayern munchen",
  dortmund: "borussia dortmund",
  bvb: "borussia dortmund",
  lakers: "los angeles lakers",
  celtics: "boston celtics",
  warriors: "golden state warriors",
  knicks: "new york knicks",
  spurs: "san antonio spurs",
  wemby: "wembanyama",
  ldc: "champions league",
  ucl: "champions league",
};

interface RawSearchItem {
  id?: string;
  uid?: string;
  type?: string;
  displayName?: string;
  subtitle?: string;
  description?: string;
  sport?: string;
  defaultLeagueSlug?: string;
  image?: { default?: string };
  link?: { web?: string };
}

interface RawSearchResponse {
  results?: Array<{
    type?: string;
    contents?: RawSearchItem[];
  }>;
}

interface RawPlayerOverview {
  statistics?: {
    labels?: string[];
    splits?: Array<{
      displayName?: string;
      stats?: string[];
    }>;
  };
  gameLog?: {
    events?: Record<
      string,
      {
        id?: string;
        atVs?: string;
        gameDate?: string;
        score?: string;
        gameResult?: string;
        leagueAbbreviation?: string;
        opponent?: { displayName?: string };
      }
    >;
    statistics?: Array<{
      labels?: string[];
      events?: Array<{
        eventId?: string;
        stats?: string[];
      }>;
    }>;
  };
}

interface RawTennisRankings {
  rankings?: Array<{
    ranks?: Array<{
      current?: number;
      previous?: number;
      points?: number;
      athlete?: {
        id?: string;
        displayName?: string;
        flag?: string;
        flagAltText?: string;
        headshot?: string;
        age?: number;
      };
    }>;
  }>;
}

function normalizeSearchText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function extractNumericIdFromUid(uid: string | undefined, prefix: "t" | "a"): string | null {
  if (!uid) return null;
  const regex = new RegExp(`~${prefix}:(\\d+)`);
  const match = uid.match(regex);
  return match?.[1] ?? null;
}

function resolveClubLeague(
  sport: string | undefined,
  leagueSlug: string | undefined
): LeagueConfig | undefined {
  if (!sport || !leagueSlug) return undefined;
  if (SUPPORTED_CLUB_LEAGUES.has(leagueSlug)) {
    return getLeagueById(leagueSlug);
  }
  return undefined;
}

function searchLocalLeagues(rawQuery: string): LeagueConfig[] {
  const norm = normalizeSearchText(rawQuery);
  const expanded = ALIAS_EXPANSIONS[norm] ?? norm;
  if (!norm) return [];

  return LEAGUES.filter((l) => {
    const haystack = normalizeSearchText(
      `${l.name} ${l.shortName} ${l.country} ${l.badgeText} ${l.sport}`
    );
    return haystack.includes(norm) || haystack.includes(expanded);
  });
}

export async function searchEspnGlobal(
  rawQuery: string
): Promise<GlobalSearchResults> {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) {
    return {
      query: trimmed,
      leagues: searchLocalLeagues(trimmed),
      clubs: [],
      players: [],
    };
  }

  const leagues = searchLocalLeagues(trimmed);
  const norm = normalizeSearchText(trimmed);
  const apiQuery = ALIAS_EXPANSIONS[norm] ?? trimmed;

  const url = `${ESPN_SEARCH_URL}?query=${encodeURIComponent(
    apiQuery
  )}&type=team,player&limit=18`;

  let raw: RawSearchResponse | null = null;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      raw = (await res.json()) as RawSearchResponse;
    }
  } catch {
    raw = null;
  }

  const clubs: SearchClubResult[] = [];
  const seenClubKeys = new Set<string>();

  const teamItems =
    raw?.results?.find((g) => g.type === "team")?.contents ?? [];
  for (const item of teamItems) {
    const teamId = extractNumericIdFromUid(item.uid, "t");
    const leagueCfg = resolveClubLeague(item.sport, item.defaultLeagueSlug);
    if (!teamId || !leagueCfg || leagueCfg.sport === "tennis") continue;

    const key = `${leagueCfg.id}:${teamId}`;
    if (seenClubKeys.has(key)) continue;
    seenClubKeys.add(key);

    const displayName = item.displayName ?? "Club";
    clubs.push({
      leagueName: leagueCfg.shortName,
      team: {
        sport: leagueCfg.sport as TeamSportType,
        leagueId: leagueCfg.id,
        teamId,
        name: displayName,
        shortName: displayName,
        abbreviation: displayName.slice(0, 3).toUpperCase(),
        logo: item.image?.default,
      },
    });
  }

  const players: SearchPlayerResult[] = [];
  const seenPlayerKeys = new Set<string>();

  const playerItems =
    raw?.results?.find((g) => g.type === "player")?.contents ?? [];
  for (const item of playerItems) {
    const athleteId = extractNumericIdFromUid(item.uid, "a");
    if (!athleteId) continue;

    const rawSport = item.sport;
    if (
      rawSport !== "soccer" &&
      rawSport !== "basketball" &&
      rawSport !== "tennis"
    ) {
      continue;
    }
    const sport: SportType = rawSport;
    const slug = item.defaultLeagueSlug ?? "";

    // Keep NBA for basketball, ATP/WTA for tennis, and soccer players
    if (sport === "basketball" && slug !== "nba") continue;
    if (sport === "tennis" && slug !== "atp" && slug !== "wta") continue;

    const key = `${sport}:${athleteId}`;
    if (seenPlayerKeys.has(key)) continue;
    seenPlayerKeys.add(key);

    players.push({
      athleteId,
      name: item.displayName ?? "Joueur",
      sport,
      leagueSlug: slug || (sport === "basketball" ? "nba" : sport === "tennis" ? "atp" : "all"),
      subtitle: item.subtitle,
      description: item.description,
      headshotUrl: item.image?.default,
      webUrl: item.link?.web,
    });
  }

  return {
    query: trimmed,
    leagues: leagues.slice(0, 5),
    clubs: clubs.slice(0, 8),
    players: players.slice(0, 8),
  };
}

const STAT_LABEL_FR: Record<string, string> = {
  GP: "Matchs joués",
  APP: "Apparitions",
  STRT: "Titularisations",
  MIN: "Minutes",
  PTS: "Points / match",
  REB: "Rebonds / match",
  AST: "Passes / match",
  BLK: "Contres / match",
  STL: "Interceptions / match",
  "FG%": "Tirs %",
  "3P%": "3 Pts %",
  "FT%": "Lancers %",
  G: "Buts",
  A: "Passes déc.",
  SHOT: "Tirs",
  SOG: "Tirs cadrés",
  YC: "Cartons jaunes",
  RC: "Cartons rouges",
};

export async function fetchPlayerDetail(
  player: SearchPlayerResult
): Promise<PlayerDetailResponse> {
  if (player.sport === "tennis") {
    const tour = player.leagueSlug === "wta" ? "wta" : "atp";
    let worldRank: number | undefined;
    let previousRank: number | undefined;
    let rankingPoints: number | undefined;
    let flagUrl: string | undefined;
    let countryName: string | undefined;
    let age: number | undefined;
    let headshotUrl = player.headshotUrl;

    try {
      const res = await fetch(`${ESPN_SITE_BASE}/tennis/${tour}/rankings`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as RawTennisRankings;
        const entry = data.rankings?.[0]?.ranks?.find(
          (r) => r.athlete?.id === player.athleteId
        );
        if (entry) {
          worldRank = entry.current;
          previousRank = entry.previous;
          rankingPoints = entry.points;
          flagUrl = entry.athlete?.flag;
          countryName = entry.athlete?.flagAltText;
          age = entry.athlete?.age;
          headshotUrl = entry.athlete?.headshot ?? headshotUrl;
        }
      }
    } catch {
      // ignore
    }

    const statSplits: PlayerStatSplit[] = [];
    if (worldRank !== undefined) {
      const diff =
        previousRank !== undefined ? previousRank - worldRank : 0;
      statSplits.push({
        title: `Classement Mondial ${tour.toUpperCase()}`,
        items: [
          { label: "Rang mondial", value: `#${worldRank}` },
          {
            label: "Points officiels",
            value:
              rankingPoints !== undefined
                ? new Intl.NumberFormat("fr-FR").format(rankingPoints)
                : "–",
          },
          {
            label: "Évolution",
            value: diff > 0 ? `+${diff}` : diff < 0 ? String(diff) : "=",
          },
          ...(age ? [{ label: "Âge", value: `${age} ans` }] : []),
        ],
      });
    }

    return {
      athleteId: player.athleteId,
      name: player.name,
      sport: player.sport,
      subtitle: player.subtitle ?? `Circuit ${tour.toUpperCase()}`,
      headshotUrl,
      flagUrl,
      countryName,
      age,
      worldRank,
      previousRank,
      rankingPoints,
      statSplits,
      recentGames: [],
      webUrl: player.webUrl,
      fetchedAt: new Date().toISOString(),
    };
  }

  // Football or NBA
  const overviewPath =
    player.sport === "soccer"
      ? `${ESPN_WEB_COMMON_BASE}/soccer/all/athletes/${player.athleteId}/overview`
      : `${ESPN_WEB_COMMON_BASE}/basketball/nba/athletes/${player.athleteId}/overview`;

  const res = await fetch(overviewPath, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Statistiques joueur indisponibles (${res.status})`);
  }

  const raw = (await res.json()) as RawPlayerOverview;
  const labels = raw.statistics?.labels ?? [];
  const splits = raw.statistics?.splits ?? [];

  const preferredLabels =
    player.sport === "basketball"
      ? ["GP", "MIN", "PTS", "REB", "AST", "FG%", "3P%", "BLK", "STL"]
      : ["STRT", "G", "A", "SHOT", "SOG", "YC", "RC"];

  const statSplits: PlayerStatSplit[] = splits
    .slice(0, 4)
    .map((split) => {
      const values = split.stats ?? [];
      const items: Array<{ label: string; value: string }> = [];

      for (const key of preferredLabels) {
        const idx = labels.indexOf(key);
        if (idx >= 0 && values[idx] !== undefined) {
          items.push({
            label: STAT_LABEL_FR[key] ?? key,
            value: values[idx],
          });
        }
      }

      return {
        title: split.displayName ?? "Saison",
        items,
      };
    })
    .filter((s) => s.items.length > 0);

  // Recent games from gameLog
  const recentGames: PlayerRecentGame[] = [];
  const eventsMap = raw.gameLog?.events ?? {};
  const gameStatGroup = raw.gameLog?.statistics?.[0];
  const gameLabels = gameStatGroup?.labels ?? [];
  const gameEventsStats = gameStatGroup?.events ?? [];

  for (const gs of gameEventsStats.slice(0, 5)) {
    const ev = gs.eventId ? eventsMap[gs.eventId] : undefined;
    if (!ev) continue;

    const resChar = (ev.gameResult ?? "").toUpperCase();
    const outcome: MatchOutcome =
      resChar === "W" ? "W" : resChar === "L" ? "L" : "D";

    const statParts: string[] = [];
    const vals = gs.stats ?? [];
    if (player.sport === "basketball") {
      const ptsI = gameLabels.indexOf("PTS");
      const rebI = gameLabels.indexOf("REB");
      const astI = gameLabels.indexOf("AST");
      if (ptsI >= 0 && vals[ptsI]) statParts.push(`${vals[ptsI]} PTS`);
      if (rebI >= 0 && vals[rebI]) statParts.push(`${vals[rebI]} REB`);
      if (astI >= 0 && vals[astI]) statParts.push(`${vals[astI]} AST`);
    } else {
      const gI = gameLabels.indexOf("G");
      const aI = gameLabels.indexOf("A");
      if (gI >= 0 && Number(vals[gI]) > 0) statParts.push(`${vals[gI]}⚽`);
      if (aI >= 0 && Number(vals[aI]) > 0) statParts.push(`${vals[aI]}🅰️`);
    }

    recentGames.push({
      id: ev.id ?? gs.eventId ?? String(recentGames.length),
      date: ev.gameDate ?? "",
      atVs: ev.atVs ?? "vs",
      opponentName: ev.opponent?.displayName ?? "Adversaire",
      score: ev.score ?? "-",
      outcome,
      leagueName: ev.leagueAbbreviation,
      statSummary: statParts.length > 0 ? statParts.join(" • ") : undefined,
    });
  }

  return {
    athleteId: player.athleteId,
    name: player.name,
    sport: player.sport,
    subtitle: player.subtitle ?? player.description,
    headshotUrl: player.headshotUrl,
    statSplits,
    recentGames,
    webUrl: player.webUrl,
    fetchedAt: new Date().toISOString(),
  };
}
