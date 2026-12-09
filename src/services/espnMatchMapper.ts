import { getLeagueById } from "@/config/leagues";
import {
  HeadToHeadMatch,
  MatchComparisonStat,
  MatchDetailResponse,
  MatchOutcome,
  TeamRecentFormGame,
  UnifiedMatch,
} from "@/types/sports";

const ESPN_SITE_BASE = "https://site.api.espn.com/apis/site/v2/sports";
const ESPN_STANDINGS_BASE = "https://site.api.espn.com/apis/v2/sports";

interface RawStat {
  name?: string;
  value?: number;
  displayValue?: string;
}

interface RawTeamInfo {
  id?: string;
  displayName?: string;
  shortDisplayName?: string;
  name?: string;
  abbreviation?: string;
  logo?: string;
  logos?: Array<{ href?: string }>;
}

interface RawSeriesEvent {
  id?: string;
  date?: string;
  status?: string;
  statusType?: {
    state?: "pre" | "in" | "post";
    completed?: boolean;
  };
  competitors?: Array<{
    homeAway?: "home" | "away";
    winner?: boolean;
    score?: string | number;
    team?: RawTeamInfo;
  }>;
}

interface RawLastFiveEvent {
  id?: string;
  atVs?: string;
  gameDate?: string;
  score?: string;
  gameResult?: string;
  leagueAbbreviation?: string;
  competitionName?: string;
  opponent?: {
    displayName?: string;
    abbreviation?: string;
    logo?: string;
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

interface RawStandingsPayload {
  children?: Array<{
    standings?: {
      entries?: Array<{
        team?: RawTeamInfo;
        stats?: RawStat[];
      }>;
    };
  }>;
  standings?: {
    entries?: Array<{
      team?: RawTeamInfo;
      stats?: RawStat[];
    }>;
  };
}

interface RawMatchSummary {
  seasonseries?: Array<{
    type?: string;
    summary?: string;
    events?: RawSeriesEvent[];
  }>;
  lastFiveGames?: Array<{
    team?: RawTeamInfo;
    events?: RawLastFiveEvent[];
  }>;
  standings?: {
    groups?: Array<{
      standings?: {
        entries?: Array<{
          id?: string;
          team?: RawTeamInfo | string;
          stats?: RawStat[];
        }>;
      };
    }>;
  };
}

async function safeFetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function findStat(stats: RawStat[] | undefined, name: string): RawStat | undefined {
  return stats?.find((s) => s.name === name);
}

function getLogo(team?: RawTeamInfo): string | undefined {
  return team?.logo ?? team?.logos?.[0]?.href;
}

function extractStandingsEntries(
  summary: RawMatchSummary | null,
  fallbackStandings: RawStandingsPayload | null
): Map<string, { stats: RawStat[]; rank?: number }> {
  const map = new Map<string, { stats: RawStat[]; rank?: number }>();

  // 1. Prioritize full /standings endpoint (contains full stats: pointsFor, pointsAgainst, avgPointsFor, Last Ten Games, playoffSeed)
  const fullGroups = [
    ...(fallbackStandings?.standings ? [fallbackStandings] : []),
    ...(fallbackStandings?.children ?? []),
  ];
  for (const ch of fullGroups) {
    const entries = ch.standings?.entries ?? [];
    entries.forEach((e, idx) => {
      const id = e.team?.id;
      if (id && e.stats && !map.has(id)) {
        const rankVal = Number(
          findStat(e.stats, "rank")?.value ??
            findStat(e.stats, "playoffSeed")?.value
        );
        map.set(id, {
          stats: e.stats,
          rank: Number.isFinite(rankVal) && rankVal > 0 ? rankVal : idx + 1,
        });
      }
    });
  }

  // 2. Supplement any missing team from summary.standings.groups
  for (const g of summary?.standings?.groups ?? []) {
    const entries = g.standings?.entries ?? [];
    entries.forEach((e, idx) => {
      const id =
        e.id ?? (typeof e.team === "object" ? e.team?.id : undefined);
      if (id && e.stats && !map.has(id)) {
        const rankVal = Number(
          findStat(e.stats, "rank")?.value ??
            findStat(e.stats, "playoffSeed")?.value
        );
        map.set(id, {
          stats: e.stats,
          rank: Number.isFinite(rankVal) && rankVal > 0 ? rankVal : idx + 1,
        });
      }
    });
  }

  return map;
}

function buildSoccerComparison(
  statsA: RawStat[] | undefined,
  rankA: number | undefined,
  statsB: RawStat[] | undefined,
  rankB: number | undefined
): MatchComparisonStat[] {
  const getNum = (stats: RawStat[] | undefined, name: string) =>
    Number(findStat(stats, name)?.value ?? 0);

  const gpA = Math.round(getNum(statsA, "gamesPlayed"));
  const gpB = Math.round(getNum(statsB, "gamesPlayed"));
  const wA = Math.round(getNum(statsA, "wins"));
  const wB = Math.round(getNum(statsB, "wins"));
  const dA = Math.round(getNum(statsA, "ties"));
  const dB = Math.round(getNum(statsB, "ties"));
  const lA = Math.round(getNum(statsA, "losses"));
  const lB = Math.round(getNum(statsB, "losses"));
  const ptsA = Math.round(getNum(statsA, "points"));
  const ptsB = Math.round(getNum(statsB, "points"));
  const gfA = Math.round(getNum(statsA, "pointsFor"));
  const gfB = Math.round(getNum(statsB, "pointsFor"));
  const gaA = Math.round(getNum(statsA, "pointsAgainst"));
  const gaB = Math.round(getNum(statsB, "pointsAgainst"));
  const diffA = Math.round(getNum(statsA, "pointDifferential") || gfA - gaA);
  const diffB = Math.round(getNum(statsB, "pointDifferential") || gfB - gaB);

  const avgGfA = gpA > 0 ? gfA / gpA : 0;
  const avgGfB = gpB > 0 ? gfB / gpB : 0;
  const avgGaA = gpA > 0 ? gaA / gpA : 0;
  const avgGaB = gpB > 0 ? gaB / gpB : 0;
  const winPctA = gpA > 0 ? Math.round((wA / gpA) * 100) : 0;
  const winPctB = gpB > 0 ? Math.round((wB / gpB) * 100) : 0;

  if (!statsA && !statsB) return [];

  return [
    {
      label: "Classement",
      teamAValue: rankA ? `#${rankA}` : "–",
      teamBValue: rankB ? `#${rankB}` : "–",
      teamANumeric: rankA,
      teamBNumeric: rankB,
      higherIsBetter: false,
    },
    {
      label: "Points",
      teamAValue: String(ptsA),
      teamBValue: String(ptsB),
      teamANumeric: ptsA,
      teamBNumeric: ptsB,
      higherIsBetter: true,
    },
    {
      label: "Bilan (V-N-D)",
      teamAValue: `${wA}-${dA}-${lA}`,
      teamBValue: `${wB}-${dB}-${lB}`,
      teamANumeric: winPctA,
      teamBNumeric: winPctB,
      higherIsBetter: true,
    },
    {
      label: "% Victoires",
      teamAValue: `${winPctA}%`,
      teamBValue: `${winPctB}%`,
      teamANumeric: winPctA,
      teamBNumeric: winPctB,
      higherIsBetter: true,
    },
    {
      label: "Buts marqués (moy.)",
      teamAValue: `${gfA} (${avgGfA.toFixed(2)})`,
      teamBValue: `${gfB} (${avgGfB.toFixed(2)})`,
      teamANumeric: avgGfA,
      teamBNumeric: avgGfB,
      higherIsBetter: true,
    },
    {
      label: "Buts encaissés (moy.)",
      teamAValue: `${gaA} (${avgGaA.toFixed(2)})`,
      teamBValue: `${gaB} (${avgGaB.toFixed(2)})`,
      teamANumeric: avgGaA,
      teamBNumeric: avgGaB,
      higherIsBetter: false,
    },
    {
      label: "Différence de buts",
      teamAValue: diffA > 0 ? `+${diffA}` : String(diffA),
      teamBValue: diffB > 0 ? `+${diffB}` : String(diffB),
      teamANumeric: diffA,
      teamBNumeric: diffB,
      higherIsBetter: true,
    },
  ];
}

function buildNbaComparison(
  standA: RawStat[] | undefined,
  rankA: number | undefined,
  standB: RawStat[] | undefined,
  rankB: number | undefined,
  teamStatsA: RawTeamStatistics | null,
  teamStatsB: RawTeamStatistics | null
): MatchComparisonStat[] {
  const getS = (stats: RawStat[] | undefined, name: string) =>
    findStat(stats, name);
  const getCatStat = (raw: RawTeamStatistics | null, name: string) =>
    raw?.results?.stats?.categories
      ?.flatMap((c) => c.stats ?? [])
      .find((s) => s.name === name);

  const wA = Math.round(Number(getS(standA, "wins")?.value ?? 0));
  const lA = Math.round(Number(getS(standA, "losses")?.value ?? 0));
  const wB = Math.round(Number(getS(standB, "wins")?.value ?? 0));
  const lB = Math.round(Number(getS(standB, "losses")?.value ?? 0));

  const pctA = Number(getS(standA, "winPercent")?.value ?? 0);
  const pctB = Number(getS(standB, "winPercent")?.value ?? 0);
  const pctDispA = getS(standA, "winPercent")?.displayValue ?? pctA.toFixed(3);
  const pctDispB = getS(standB, "winPercent")?.displayValue ?? pctB.toFixed(3);

  const ppgA = Number(getS(standA, "avgPointsFor")?.value ?? 0);
  const ppgB = Number(getS(standB, "avgPointsFor")?.value ?? 0);
  const oppgA = Number(getS(standA, "avgPointsAgainst")?.value ?? 0);
  const oppgB = Number(getS(standB, "avgPointsAgainst")?.value ?? 0);
  const diffA = Number(getS(standA, "differential")?.value ?? ppgA - oppgA);
  const diffB = Number(getS(standB, "differential")?.value ?? ppgB - oppgB);

  const rebA = Number(getCatStat(teamStatsA, "avgRebounds")?.value ?? 0);
  const rebB = Number(getCatStat(teamStatsB, "avgRebounds")?.value ?? 0);
  const astA = Number(getCatStat(teamStatsA, "avgAssists")?.value ?? 0);
  const astB = Number(getCatStat(teamStatsB, "avgAssists")?.value ?? 0);
  const fgA = Number(getCatStat(teamStatsA, "fieldGoalPct")?.value ?? 0);
  const fgB = Number(getCatStat(teamStatsB, "fieldGoalPct")?.value ?? 0);
  const threeA = Number(getCatStat(teamStatsA, "threePointFieldGoalPct")?.value ?? 0);
  const threeB = Number(getCatStat(teamStatsB, "threePointFieldGoalPct")?.value ?? 0);

  const streakA = getS(standA, "streak")?.displayValue ?? "–";
  const streakB = getS(standB, "streak")?.displayValue ?? "–";
  const l10A = getS(standA, "Last Ten Games")?.displayValue ?? "–";
  const l10B = getS(standB, "Last Ten Games")?.displayValue ?? "–";

  const rows: MatchComparisonStat[] = [
    {
      label: "Seed Conférence",
      teamAValue: rankA ? `#${rankA}` : "–",
      teamBValue: rankB ? `#${rankB}` : "–",
      teamANumeric: rankA,
      teamBNumeric: rankB,
      higherIsBetter: false,
    },
    {
      label: "Bilan (V-D)",
      teamAValue: `${wA}-${lA} (${pctDispA})`,
      teamBValue: `${wB}-${lB} (${pctDispB})`,
      teamANumeric: pctA,
      teamBNumeric: pctB,
      higherIsBetter: true,
    },
    {
      label: "Points / match",
      teamAValue: ppgA > 0 ? ppgA.toFixed(1) : "–",
      teamBValue: ppgB > 0 ? ppgB.toFixed(1) : "–",
      teamANumeric: ppgA || undefined,
      teamBNumeric: ppgB || undefined,
      higherIsBetter: true,
    },
    {
      label: "Pts encaissés / m",
      teamAValue: oppgA > 0 ? oppgA.toFixed(1) : "–",
      teamBValue: oppgB > 0 ? oppgB.toFixed(1) : "–",
      teamANumeric: oppgA || undefined,
      teamBNumeric: oppgB || undefined,
      higherIsBetter: false,
    },
    {
      label: "Différentiel",
      teamAValue: `${diffA > 0 ? "+" : ""}${diffA.toFixed(1)}`,
      teamBValue: `${diffB > 0 ? "+" : ""}${diffB.toFixed(1)}`,
      teamANumeric: diffA,
      teamBNumeric: diffB,
      higherIsBetter: true,
    },
  ];

  if (rebA > 0 || rebB > 0) {
    rows.push({
      label: "Rebonds / match",
      teamAValue: rebA > 0 ? rebA.toFixed(1) : "–",
      teamBValue: rebB > 0 ? rebB.toFixed(1) : "–",
      teamANumeric: rebA,
      teamBNumeric: rebB,
      higherIsBetter: true,
    });
  }
  if (astA > 0 || astB > 0) {
    rows.push({
      label: "Passes / match",
      teamAValue: astA > 0 ? astA.toFixed(1) : "–",
      teamBValue: astB > 0 ? astB.toFixed(1) : "–",
      teamANumeric: astA,
      teamBNumeric: astB,
      higherIsBetter: true,
    });
  }
  if (fgA > 0 || fgB > 0) {
    rows.push({
      label: "Adresse tirs (FG%)",
      teamAValue: fgA > 0 ? `${fgA.toFixed(1)}%` : "–",
      teamBValue: fgB > 0 ? `${fgB.toFixed(1)}%` : "–",
      teamANumeric: fgA,
      teamBNumeric: fgB,
      higherIsBetter: true,
    });
  }
  if (threeA > 0 || threeB > 0) {
    rows.push({
      label: "Adresse 3 pts (3P%)",
      teamAValue: threeA > 0 ? `${threeA.toFixed(1)}%` : "–",
      teamBValue: threeB > 0 ? `${threeB.toFixed(1)}%` : "–",
      teamANumeric: threeA,
      teamBNumeric: threeB,
      higherIsBetter: true,
    });
  }

  rows.push(
    {
      label: "10 derniers (L10)",
      teamAValue: l10A,
      teamBValue: l10B,
    },
    {
      label: "Série en cours",
      teamAValue: streakA,
      teamBValue: streakB,
    }
  );

  return rows;
}

function mapRecentGamesForTeam(
  lastFive: RawMatchSummary["lastFiveGames"],
  teamId: string
): TeamRecentFormGame[] {
  const block = lastFive?.find((b) => b.team?.id === teamId);
  if (!block?.events) return [];

  return block.events.slice(0, 5).map((ev, idx) => {
    const res = (ev.gameResult ?? "").toUpperCase();
    const outcome: MatchOutcome =
      res === "W" ? "W" : res === "L" ? "L" : "D";
    return {
      id: ev.id ?? `${teamId}-recent-${idx}`,
      date: ev.gameDate ?? "",
      atVs: ev.atVs ?? "vs",
      opponentName: ev.opponent?.displayName ?? "Adversaire",
      opponentAbbreviation: ev.opponent?.abbreviation ?? "ADV",
      opponentLogo: ev.opponent?.logo,
      score: ev.score ?? "-",
      outcome,
      competitionName: ev.leagueAbbreviation ?? ev.competitionName,
    };
  });
}

export async function fetchEspnMatchDetail(
  match: UnifiedMatch
): Promise<MatchDetailResponse> {
  if (match.sport === "tennis") {
    throw new Error("Détails de match indisponibles pour le tennis.");
  }

  const league = getLeagueById(match.leagueId);
  if (!league || league.sport === "tennis") {
    throw new Error(`Compétition incompatible : ${match.leagueId}`);
  }

  const [compA, compB] = match.competitors;
  const base = `${ESPN_SITE_BASE}/${league.sport}/${league.slug}`;
  const standingsUrl = `${ESPN_STANDINGS_BASE}/${league.sport}/${league.slug}/standings`;

  const [summary, standingsRaw, statsA, statsB] = await Promise.all([
    safeFetchJson<RawMatchSummary>(`${base}/summary?event=${match.id}`),
    safeFetchJson<RawStandingsPayload>(standingsUrl),
    league.sport === "basketball"
      ? safeFetchJson<RawTeamStatistics>(`${base}/teams/${compA.id}/statistics`)
      : Promise.resolve(null),
    league.sport === "basketball"
      ? safeFetchJson<RawTeamStatistics>(`${base}/teams/${compB.id}/statistics`)
      : Promise.resolve(null),
  ]);

  const standingsMap = extractStandingsEntries(summary, standingsRaw);
  const entryA = standingsMap.get(compA.id);
  const entryB = standingsMap.get(compB.id);

  const comparisonStats =
    league.sport === "soccer"
      ? buildSoccerComparison(
          entryA?.stats,
          entryA?.rank,
          entryB?.stats,
          entryB?.rank
        )
      : buildNbaComparison(
          entryA?.stats,
          entryA?.rank,
          entryB?.stats,
          entryB?.rank,
          statsA,
          statsB
        );

  // Head-to-head confrontations from seasonseries
  const series = summary?.seasonseries?.[0];
  const allSeriesEvents: HeadToHeadMatch[] = [];

  for (const ev of series?.events ?? []) {
    const comps = ev.competitors ?? [];
    if (comps.length < 2) continue;
    const home = comps.find((c) => c.homeAway === "home") ?? comps[0];
    const away = comps.find((c) => c.homeAway === "away") ?? comps[1];
    const completed =
      ev.status === "post" ||
      ev.statusType?.state === "post" ||
      Boolean(ev.statusType?.completed);

    allSeriesEvents.push({
      id: ev.id ?? `${match.id}-h2h-${ev.date}`,
      date: ev.date ?? "",
      completed,
      homeTeam: {
        id: home.team?.id ?? "home",
        name: home.team?.displayName ?? home.team?.shortDisplayName ?? "Domicile",
        abbreviation: home.team?.abbreviation ?? "DOM",
        logo: getLogo(home.team),
        score: home.score !== undefined ? String(home.score) : undefined,
        winner: Boolean(home.winner),
      },
      awayTeam: {
        id: away.team?.id ?? "away",
        name: away.team?.displayName ?? away.team?.shortDisplayName ?? "Extérieur",
        abbreviation: away.team?.abbreviation ?? "EXT",
        logo: getLogo(away.team),
        score: away.score !== undefined ? String(away.score) : undefined,
        winner: Boolean(away.winner),
      },
    });
  }

  const headToHeadMatches = allSeriesEvents
    .filter((m) => m.completed)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const upcomingSeriesMatches = allSeriesEvents
    .filter((m) => !m.completed && m.id !== match.id)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let teamAWins = 0;
  let teamBWins = 0;
  let draws = 0;

  for (const h2h of headToHeadMatches) {
    const aIsHome = h2h.homeTeam.id === compA.id;
    const aSide = aIsHome ? h2h.homeTeam : h2h.awayTeam;
    const bSide = aIsHome ? h2h.awayTeam : h2h.homeTeam;
    if (aSide.winner) teamAWins++;
    else if (bSide.winner) teamBWins++;
    else draws++;
  }

  return {
    matchId: match.id,
    sport: league.sport,
    leagueId: league.id,
    leagueName: league.name,
    teamA: {
      sport: league.sport,
      leagueId: league.id,
      teamId: compA.id,
      name: compA.name,
      shortName: compA.shortName,
      abbreviation: compA.abbreviation,
      logo: compA.logo,
      score: match.state === "upcoming" ? undefined : compA.score,
      record: compA.record,
      rank: entryA?.rank,
    },
    teamB: {
      sport: league.sport,
      leagueId: league.id,
      teamId: compB.id,
      name: compB.name,
      shortName: compB.shortName,
      abbreviation: compB.abbreviation,
      logo: compB.logo,
      score: match.state === "upcoming" ? undefined : compB.score,
      record: compB.record,
      rank: entryB?.rank,
    },
    comparisonStats,
    h2hSummary: {
      teamAWins,
      draws,
      teamBWins,
      totalPlayed: headToHeadMatches.length,
    },
    headToHeadMatches,
    upcomingSeriesMatches,
    teamARecentGames: mapRecentGamesForTeam(summary?.lastFiveGames, compA.id),
    teamBRecentGames: mapRecentGamesForTeam(summary?.lastFiveGames, compB.id),
    fetchedAt: new Date().toISOString(),
  };
}
