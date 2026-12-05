import { describe, expect, it } from 'vitest'
import { match, team } from '../test/factories'
import { fromTeamSide, getCumulativeStats, isPointsMatch } from './matches'

const ARSENAL = team(57, 'Arsenal')
const CHELSEA = team(61, 'Chelsea')

describe('fromTeamSide', () => {
    it('reads a home win from the home team side', () => {
        const side = fromTeamSide(match({ home: ARSENAL, away: CHELSEA, goals: [2, 1] }), ARSENAL.id)
        expect(side).toMatchObject({ isHome: true, opponent: CHELSEA, goalsFor: 2, goalsAgainst: 1, result: 'W', onPenalties: false })
    })

    it('reads the same match as a loss from the away team side', () => {
        const side = fromTeamSide(match({ home: ARSENAL, away: CHELSEA, goals: [2, 1] }), CHELSEA.id)
        expect(side).toMatchObject({ isHome: false, opponent: ARSENAL, goalsFor: 1, goalsAgainst: 2, result: 'L' })
    })

    it('reads a draw', () => {
        expect(fromTeamSide(match({ home: ARSENAL, away: CHELSEA, goals: [0, 0] }), ARSENAL.id).result).toBe('D')
    })

    it('settles a level knockout tie with the penalty shoot-out winner', () => {
        const shootOut = match({ home: ARSENAL, away: CHELSEA, goals: [1, 1] })
        shootOut.score.duration = 'PENALTY_SHOOTOUT'
        shootOut.score.winner = 'AWAY_TEAM'
        expect(fromTeamSide(shootOut, CHELSEA.id)).toMatchObject({ result: 'W', onPenalties: true })
        expect(fromTeamSide(shootOut, ARSENAL.id)).toMatchObject({ result: 'L', onPenalties: true })
    })

    it('has no result for a match without a score', () => {
        expect(fromTeamSide(match({ home: ARSENAL, away: CHELSEA, status: 'TIMED' }), ARSENAL.id).result).toBeNull()
    })
})

describe('isPointsMatch', () => {
    it('keeps league matches and the Champions League league phase, not knockout rounds', () => {
        expect(isPointsMatch(match({ home: ARSENAL, away: CHELSEA, stage: 'REGULAR_SEASON' }))).toBe(true)
        expect(isPointsMatch(match({ home: ARSENAL, away: CHELSEA, stage: 'LEAGUE_STAGE' }))).toBe(true)
        expect(isPointsMatch(match({ home: ARSENAL, away: CHELSEA, stage: 'ROUND_OF_16' }))).toBe(false)
    })
})

describe('getCumulativeStats', () => {
    // Given out of order on purpose: the stats must follow the dates
    const history = [
        match({ home: CHELSEA, away: ARSENAL, goals: [1, 1], utcDate: '2026-09-15T15:00:00Z', matchday: 3 }),
        match({ home: ARSENAL, away: CHELSEA, goals: [3, 0], utcDate: '2026-09-01T15:00:00Z', matchday: 1 }),
        match({ home: ARSENAL, away: CHELSEA, goals: [0, 2], utcDate: '2026-09-08T15:00:00Z', matchday: 2 }),
        // Knockout match: no league points, left out
        match({ home: ARSENAL, away: CHELSEA, goals: [5, 0], utcDate: '2026-09-20T15:00:00Z', stage: 'ROUND_OF_16' }),
    ]

    it('adds up points and goals in chronological order', () => {
        const stats = getCumulativeStats(history, ARSENAL.id)
        expect(stats.map(s => s.result)).toEqual(['W', 'L', 'D'])
        expect(stats.map(s => s.points)).toEqual([3, 3, 4])
        expect(stats.map(s => s.totalGoalsFor)).toEqual([3, 3, 4])
        expect(stats.map(s => s.totalGoalsAgainst)).toEqual([0, 2, 3])
        expect(stats.map(s => s.game)).toEqual([1, 2, 3])
    })

    it('describes each match from the team side', () => {
        const [first, , third] = getCumulativeStats(history, ARSENAL.id)
        expect(first).toMatchObject({ opponent: 'Chelsea', isHome: true, matchday: 1 })
        expect(third).toMatchObject({ isHome: false, goalsFor: 1, goalsAgainst: 1 })
    })

    it('is empty before the first match', () => {
        expect(getCumulativeStats([], ARSENAL.id)).toEqual([])
    })
})
