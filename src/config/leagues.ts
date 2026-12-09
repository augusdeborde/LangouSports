import { LeagueConfig, SportType } from "@/types/sports";

export const LEAGUES: LeagueConfig[] = [
  // Football
  {
    id: "fra.1",
    sport: "soccer",
    slug: "fra.1",
    name: "Ligue 1",
    shortName: "Ligue 1",
    country: "France",
    accentColor: "#3B82F6",
    badgeText: "L1",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/9.png",
  },
  {
    id: "eng.1",
    sport: "soccer",
    slug: "eng.1",
    name: "Premier League",
    shortName: "Premier League",
    country: "Angleterre",
    accentColor: "#A855F7",
    badgeText: "PL",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/23.png",
  },
  {
    id: "esp.1",
    sport: "soccer",
    slug: "esp.1",
    name: "La Liga",
    shortName: "La Liga",
    country: "Espagne",
    accentColor: "#F97316",
    badgeText: "LL",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/15.png",
  },
  {
    id: "ita.1",
    sport: "soccer",
    slug: "ita.1",
    name: "Serie A",
    shortName: "Serie A",
    country: "Italie",
    accentColor: "#06B6D4",
    badgeText: "SA",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/12.png",
  },
  {
    id: "ger.1",
    sport: "soccer",
    slug: "ger.1",
    name: "Bundesliga",
    shortName: "Bundesliga",
    country: "Allemagne",
    accentColor: "#EF4444",
    badgeText: "BL",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/10.png",
  },
  {
    id: "uefa.champions",
    sport: "soccer",
    slug: "uefa.champions",
    name: "UEFA Champions League",
    shortName: "Champions League",
    country: "Europe",
    accentColor: "#6366F1",
    badgeText: "UCL",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2.png",
  },
  {
    id: "uefa.europa",
    sport: "soccer",
    slug: "uefa.europa",
    name: "UEFA Europa League",
    shortName: "Europa League",
    country: "Europe",
    accentColor: "#F59E0B",
    badgeText: "UEL",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png",
  },
  {
    id: "uefa.europa.conf",
    sport: "soccer",
    slug: "uefa.europa.conf",
    name: "UEFA Conference League",
    shortName: "Conference League",
    country: "Europe",
    accentColor: "#10B981",
    badgeText: "UECL",
    logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png",
  },

  // Basketball
  {
    id: "nba",
    sport: "basketball",
    slug: "nba",
    name: "NBA",
    shortName: "NBA",
    country: "États-Unis",
    accentColor: "#F97316",
    badgeText: "NBA",
    logoUrl: "https://a.espncdn.com/i/teamlogos/leagues/500/nba.png",
  },

  // Tennis
  {
    id: "atp",
    sport: "tennis",
    slug: "atp",
    name: "ATP Tour",
    shortName: "ATP (Hommes)",
    country: "Circuit Mondial",
    accentColor: "#10B981",
    badgeText: "ATP",
  },
  {
    id: "wta",
    sport: "tennis",
    slug: "wta",
    name: "WTA Tour",
    shortName: "WTA (Femmes)",
    country: "Circuit Mondial",
    accentColor: "#EC4899",
    badgeText: "WTA",
  },
];

export const DEFAULT_FAVORITE_LEAGUE_IDS: string[] = [
  "fra.1",
  "uefa.champions",
  "nba",
  "atp",
];

export const SPORT_META: Record<
  SportType,
  { label: string; color: string; description: string }
> = {
  soccer: {
    label: "Football",
    color: "#10B981",
    description: "Championnats majeurs & Coupes d'Europe",
  },
  basketball: {
    label: "Basketball",
    color: "#F97316",
    description: "Saison régulière & Playoffs NBA",
  },
  tennis: {
    label: "Tennis",
    color: "#EAB308",
    description: "Circuits ATP & WTA, Grands Chelems & Masters 1000",
  },
};

export function getLeagueById(id: string): LeagueConfig | undefined {
  return LEAGUES.find((league) => league.id === id);
}

export function getLeagueBySportAndSlug(
  sport: string,
  slug: string
): LeagueConfig | undefined {
  return LEAGUES.find((league) => league.sport === sport && league.slug === slug);
}

export function getLeaguesBySport(sport: SportType): LeagueConfig[] {
  return LEAGUES.filter((league) => league.sport === sport);
}
