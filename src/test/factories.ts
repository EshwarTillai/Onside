// Small builders for test data, typed like the API answers
import type { Match, Row, Team } from '../types/utils'

export function team(id: number, name = `Team ${id}`): Team {
    return { id, name, shortName: name, tla: name.slice(0, 3).toUpperCase(), crest: `https://crests.example/${id}.png` }
}

let nextMatchId = 1

export function match(overrides: Partial<Match> & { home: Team, away: Team, goals?: [number | null, number | null] }): Match {
    const { home, away, goals = [null, null], ...rest } = overrides
    return {
        id: nextMatchId++,
        utcDate: '2026-09-01T15:00:00Z',
        status: 'FINISHED',
        matchday: 1,
        stage: 'REGULAR_SEASON',
        homeTeam: home,
        awayTeam: away,
        score: { winner: null, duration: 'REGULAR', fullTime: { home: goals[0], away: goals[1] } },
        ...rest,
    }
}

export function row(position: number, teamOverride?: Team, stats: Partial<Row> = {}): Row {
    return {
        position,
        team: teamOverride ?? team(position, `Club ${position}`),
        playedGames: 10, form: '', won: 5, draw: 2, lost: 3,
        points: 40 - position, goalsFor: 20, goalsAgainst: 10, goalDifference: 10,
        ...stats,
    }
}
