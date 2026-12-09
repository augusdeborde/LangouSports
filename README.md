# PulseSports — Suivi Sportif Multi-Sports en Temps Réel

Application web moderne et ultra-fluide construite avec **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React** et **TanStack Query**, consommant **100 % de données réelles** depuis les endpoints publics JSON d'ESPN (sans aucune clé API).

---

## Compétitions couvertes

- **Football :** Ligue 1 (`fra.1`), Premier League (`eng.1`), La Liga (`esp.1`), Serie A (`ita.1`), Bundesliga (`ger.1`), UEFA Champions League (`uefa.champions`), UEFA Europa League (`uefa.europa`), UEFA Conference League (`uefa.europa.conf`).
- **Basketball :** NBA (`nba`) — scores en direct par quart-temps et classements Conférence Est & Ouest (zones Playoffs & Play-In).
- **Tennis :** Circuits **ATP** (Hommes) et **WTA** (Femmes) — tournois en cours (Grands Chelems, Masters 1000, Finals), tableaux Simple/Double, scores détaillés set par set avec tie-breaks, service en cours et classements mondiaux Top 100.

---

## Architecture du projet (Export Statique 100 % Autonome)

```text
src/
├── app/
│   ├── globals.css                               # Thème sombre #09090B, glassmorphism, tabular-nums
│   ├── layout.tsx                                # Polices Inter & JetBrains Mono + QueryProvider
│   ├── not-found.tsx                             # Page 404 statique
│   └── page.tsx                                  # Point d'entrée principal
├── config/
│   └── leagues.ts                                # Registre central des sports & slugs ESPN
├── services/
│   ├── espnMapper.ts                             # Client ESPN & adaptateurs Football / NBA / Tennis
│   └── espnTeamMapper.ts                         # Client ESPN fiches clubs (stats, matchs, compos)
├── types/
│   └── sports.ts                                 # Interfaces unifiées & spécifiques par sport
├── hooks/
│   ├── useFavorites.ts                           # Persistance localStorage des ligues favorites
│   ├── useFavoriteTeams.ts                       # Persistance localStorage des équipes favorites
│   ├── useSportsData.ts                          # Hooks TanStack Query (auto-refresh 30s + flash score)
│   └── useTeamData.ts                            # Hooks TanStack Query fiches clubs & équipes favorites
└── components/
    ├── layout/                                   # Sidebar desktop/mobile & TopBar avec layoutId
    ├── matches/                                  # Cartes Foot/NBA, cartes & tournois Tennis, calendrier
    ├── standings/                                # Tableaux Football, Conférences NBA, Top 100 ATP/WTA
    ├── teams/                                    # Fiche club détaillée & bande Mes Équipes Favorites
    ├── providers/                                # TanStack QueryClientProvider
    └── ui/                                       # Logos avec fallback & Skeleton loaders
```

### Flux de données & Déploiement Cloudflare Pages (Direct Upload)

1. **Appels 100 % côté client :** Le navigateur interroge directement les endpoints JSON publics de `site.api.espn.com` via `fetch` avec mise en cache intelligente gérée par TanStack Query (`staleTime: 15s`, rafraîchissement automatique toutes les **30 secondes** lorsque l'onglet est actif).
2. **Export Statique (`output: 'export'`) :** `npm run build` génère un dossier **`out/`** 100 % autonome (`index.html`, `404.html`, `_next/`) prêt à être glissé-déposé sur **Cloudflare Pages → Direct Upload**.

---

## Démarrage rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev

# 3. Ouvrir dans le navigateur
# http://localhost:3000
```

---

## Comment ajouter facilement d'autres ligues ESPN

L'ensemble des compétitions est centralisé dans **`src/config/leagues.ts`**. Pour ajouter une nouvelle ligue (par exemple la **Liga Portugal**, l'**Eredivisie**, la **MLS** ou la **WNBA**), il suffit d'ajouter une entrée dans le tableau `LEAGUES` :

```ts
// Exemple : ajouter la Liga Portugal et l'Eredivisie dans src/config/leagues.ts
{
  id: "por.1",
  sport: "soccer",
  slug: "por.1",
  name: "Liga Portugal",
  shortName: "Liga Portugal",
  country: "Portugal",
  accentColor: "#10B981",
  badgeText: "LP",
  logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/14.png",
},
{
  id: "ned.1",
  sport: "soccer",
  slug: "ned.1",
  name: "Eredivisie",
  shortName: "Eredivisie",
  country: "Pays-Bas",
  accentColor: "#F97316",
  badgeText: "ERE",
  logoUrl: "https://a.espncdn.com/i/leaguelogos/soccer/500/11.png",
},
```

Les API Routes (`/api/sports/[sport]/[league]/scoreboard` et `/standings`), la barre latérale, le système de favoris et l'agrégation en temps réel prendront automatiquement en charge toute nouvelle ligue ajoutée dans `LEAGUES`.

### Exemples de slugs ESPN compatibles

| Sport | Compétition | `sport` | `slug` |
| :--- | :--- | :--- | :--- |
| Football | Liga Portugal | `soccer` | `por.1` |
| Football | Eredivisie | `soccer` | `ned.1` |
| Football | Ligue 2 | `soccer` | `fra.2` |
| Football | MLS | `soccer` | `usa.1` |
| Football | Coupe de France | `soccer` | `fra.coupe_de_france` |
| Basketball | WNBA | `basketball` | `wnba` |
| Basketball | NCAA Hommes | `basketball` | `mens-college-basketball` |
