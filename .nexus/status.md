# Status — Onside

**Last updated:** 2026-12-05.

## Where things stand

- Project scaffolded (Vite + React + TS, `strict: true` verified with a clean build).
- `/api` proxy routes written and tested locally with `vercel dev`:
  - `standings.ts` — proxies `/v4/competitions/{code}/standings`, validates the competition code against the 5 supported leagues.
  - `team-matches.ts` — proxies `/v4/teams/{id}/matches`, splits the response into `{ history, fixtures }` server-side (FINISHED vs everything else) so the front doesn't duplicate that filter logic.
  - Both run on the Vercel Edge runtime (`export const config = { runtime: "edge" }`), required since the handler signature is the Fetch API `(Request) => Response` style.
- CI: GitHub Actions workflow (`.github/workflows/ci.yml`) runs typecheck + lint on every PR and on push to `main`.
- Setup checklist fully done (API key in `.env`, Stitch AI mockups for all MVP screens).
- TanStack Router wired up, Navbar with light/dark theme toggle (`ThemeProvider`, memoized context value; CSS variables in `index.css`).
- **Home view** done (static list of the 5 competitions, accessibility pass, responsive breakpoints at 770px and 360px).
- **Competition view** done (PR #6):
  - Standings fetched in the `competition.$ligueCode.tsx` layout route loader (`/api/standings`), shared with child routes via `getRouteApi`.
  - `Standing.tsx`: sortable columns (rank, P, W, D, L, GD, Pts) with `aria-sort` and an `aria-live` announcement, debounced (500ms) team-name search, horizontal scroll region for small screens, team names link to the team route.
  - Error state: `StandingError` (message + "Try again" via `router.invalidate()`).
- **Breadcrumb** done (PR #8): nested routes `/competition/$ligueCode/` and `/competition/$ligueCode/team/$teamId`; each loader returns a `crumb`, `Breadcrumb.tsx` builds the trail from `useMatches()`.

## Known gaps / tech debt

- **Team view is a placeholder**: `competition.$ligueCode.team.$teamId.tsx` only renders the `teamId`, and its crumb is the raw id instead of the team name.
- **No loading state** on the competition route (no `pendingComponent`).
- **No empty state** when the search matches no team.
- `useFetch` hook is no longer used since data moved to route loaders — delete it or use it in the team view.
- Recharts is not installed yet (needed for the points chart).
- README is still the default Vite template.
- Not deployed to Vercel yet.

## Next step

- Team view: add a loader calling `/api/team-matches?id=…`, show season history (score, opponent, date, home/away) and upcoming fixtures, use the team name as the crumb.
- Then: cumulative points chart (Recharts), loading/empty states, final a11y/responsive pass, README, Vercel deploy.
