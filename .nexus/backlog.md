# Backlog — Onside

## Setup
- [x] Scaffold Vite + React + TS project.
- [x] Enable `strict: true` in `tsconfig.app.json`.
- [x] Create `/api` folder for the serverless proxy.
- [x] `.env.example` for `FOOTBALL_DATA_API_KEY`, `.env`/`.env.local` gitignored.
- [x] Get a football-data.org API key.
- [x] Design mockups (Stitch AI).

## MVP
- [x] `/api` proxy route(s) to football-data.org.
- [x] Home: list of the 5 competitions.
- [x] Champions League: home card, 36-team league-phase table with its own zones, team view and chart (league phase only).
- [x] Breadcrumb navigation (Home › Competition › Team).
- [x] Competition view: standings table, sortable columns.
- [x] Competition view: search/filter by team name (debounced).
- [x] Team view: full season history (score, opponent, date, home/away).
- [x] Team view: upcoming fixtures.
- [x] Team view: cumulative points chart (Recharts), with a Points | Goals toggle (goals scored vs conceded).
- [ ] Loading / error / empty / data states on every fetching view.
- [ ] Accessibility pass (keyboard nav, screen reader check, contrast).
- [ ] Responsive pass.
- [ ] README.
- [ ] Deploy to Vercel.

## Bonus (only after the MVP above is fully done and polished)
- [ ] Team comparison (pick 2 teams, overlaid chart).
