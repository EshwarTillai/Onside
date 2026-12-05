# Onside

Football stats for Europe's top competitions: standings, team results, upcoming fixtures and season progression charts, built as an accessible, responsive, strictly typed React app.

**Live demo:** coming soon (Vercel).

## Features

- **6 competitions**: Premier League, La Liga, Serie A, Bundesliga, Ligue 1 and the UEFA Champions League (36-team league phase).
- **Standings**: sortable columns (rank, played, W/D/L, goal difference, points) and a debounced team search with an empty state.
- **Table zones** per competition (e.g. Champions League places and relegation in leagues; round of 16 / knockout play-offs / eliminated in the Champions League), with a legend. Zones follow each team's real position, even when the table is sorted or filtered.
- **Team view**: season results (date, home/away, opponent, score, W/D/L) and upcoming fixtures.
- **Season progression chart** with a **Points | Goals** toggle: cumulative points, or goals scored vs conceded, over the whole season.
- **Breadcrumb navigation** (Home › Competition › Team) and a loading indicator while data is fetched.
- **Light / dark theme**, remembered between visits and following the system preference by default, with no flash on reload.
- **Accessibility**: keyboard navigation (including the chart), screen reader announcements for sorting and search results, text contrast ≥ 4.5:1, and chart / zone colors validated for color-blind readers (never color alone: legends, dashed lines, hidden labels).

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) (`strict: true`)
- [Vite](https://vite.dev/)
- [TanStack Router](https://tanstack.com/router) (file-based routes, route loaders, code splitting per route)
- [Recharts](https://recharts.org/) for the charts
- [Vercel](https://vercel.com/) serverless functions for the API proxy
- [oxlint](https://oxc.rs/docs/guide/usage/linter) + GitHub Actions CI (typecheck and lint on every PR)

## Architecture

The data comes from [football-data.org](https://www.football-data.org/). Its API key must never reach the browser, so the frontend only calls this project's own `/api` routes, which add the key server-side and forward the request:

```
React SPA  →  /api/standings?competition=PL      →  football-data.org
           →  /api/team-matches?id=57&competition=PL      (X-Auth-Token added server-side)
           ←  JSON                                ←
```

- `api/standings.ts`: standings of a supported competition.
- `api/team-matches.ts`: a team's matches in one competition, split server-side into `history` (finished) and `fixtures` (upcoming).
- Both routes validate the competition code against the supported list (`api/_competitions.ts`).

The free tier allows **10 requests per minute**. A standings page costs one request, a team page two (the competition's standings, plus the team's whole season in a single call), which keeps normal use well under the limit.

More details and the reasoning behind these choices are in [`.nexus/architecture.md`](.nexus/architecture.md).

## Getting started

Requirements: Node.js 22+ and the [Vercel CLI](https://vercel.com/docs/cli) (`npm i -g vercel`).

1. Get a free API key at [football-data.org](https://www.football-data.org/client/register).
2. Create your `.env` from the example and paste your key:
   ```bash
   cp .env.example .env
   # FOOTBALL_DATA_API_KEY=your_key_here
   ```
3. Install and run:
   ```bash
   npm install
   vercel dev
   ```
4. Open the URL printed by `vercel dev` (http://localhost:3000 by default).

> **Use `vercel dev`, not `npm run dev`.** `npm run dev` only starts Vite: the `/api` routes aren't served, so every page that fetches data fails.

## Scripts

| Command | What it does |
|---|---|
| `vercel dev` | Runs the app **and** the `/api` serverless routes locally |
| `npm run dev` | Vite dev server only (no `/api`) |
| `npm run build` | Typecheck (`tsc -b`) and production build |
| `npm run lint` | Lint with oxlint |
| `npm run preview` | Preview the production build (no `/api`) |

## Project structure

```
api/                 Serverless proxy routes (Vercel functions)
src/
  routes/            TanStack Router file routes (+ loaders)
  components/        UI components (Standing, TeamView, TeamCharts, Breadcrumb, …)
  context/           Theme provider
  customHooks/       useDebounce
  utils/             Match stats (cumulative points/goals) and competition zones
  types/             API response types
.nexus/              Project docs: specifications, architecture, backlog, status
```

## Data & limits

- Data © [football-data.org](https://www.football-data.org/), used under their free tier and its terms.
- The free tier covers the 6 competitions above. The Europa League and player-level stats (scorers, lineups…) require a paid plan, so they're out of scope.
- The Champions League chart only counts league-phase matches (knockout matches give no points); knockout results still appear in the team's results.

## Deployment

Deployed on Vercel. In the Vercel project settings, add the environment variable `FOOTBALL_DATA_API_KEY` (never prefix it with `VITE_`, which would inline it into the client bundle).

## License

[MIT](LICENSE) © 2026 Eshwar Tillaisababady
