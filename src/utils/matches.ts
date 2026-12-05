import type { Match, Team } from "../types/utils"
import { POINTS_STAGES } from "./competitions"

export type Result = 'W' | 'D' | 'L'

export const RESULT_LABEL: Record<Result, string> = { W: 'Win', D: 'Draw', L: 'Loss' }

const POINTS: Record<Result, number> = { W: 3, D: 1, L: 0 }

// Everything a row needs, seen from the selected team's side
export function fromTeamSide(match: Match, teamId: number) {
    const isHome = match.homeTeam.id === teamId
    const opponent: Team = isHome ? match.awayTeam : match.homeTeam
    const goalsFor = isHome ? match.score.fullTime.home : match.score.fullTime.away
    const goalsAgainst = isHome ? match.score.fullTime.away : match.score.fullTime.home
    // Knockout ties can end level and be decided on penalties: the API's winner field settles it
    const onPenalties = match.score.duration === 'PENALTY_SHOOTOUT'
    let result: Result | null = null
    if (onPenalties && match.score.winner) {
        result = match.score.winner === (isHome ? 'HOME_TEAM' : 'AWAY_TEAM') ? 'W' : 'L'
    } else if (goalsFor !== null && goalsAgainst !== null) {
        result = goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D'
    }
    return { isHome, opponent, goalsFor, goalsAgainst, result, onPenalties }
}

export interface CumulativeStat {
    game: number,          // 1-based, chronological order
    matchday: number | null,
    date: string,
    opponent: string,
    isHome: boolean,
    goalsFor: number,
    goalsAgainst: number,
    result: Result,
    points: number,        // cumulative
    totalGoalsFor: number, // cumulative
    totalGoalsAgainst: number, // cumulative
}

// Matches that give league points: the whole season in a league, only the league phase in the Champions League
export function isPointsMatch(match: Match) {
    return POINTS_STAGES.includes(match.stage)
}

// Running totals of points and goals over the played points-giving matches, oldest first
export function getCumulativeStats(history: Match[], teamId: number): CumulativeStat[] {
    const played = history.filter(isPointsMatch).sort((a, b) => a.utcDate.localeCompare(b.utcDate))
    const stats: CumulativeStat[] = []
    let points = 0
    let totalGoalsFor = 0
    let totalGoalsAgainst = 0
    for (const match of played) {
        const side = fromTeamSide(match, teamId)
        // A finished match always has a score; skip defensively if the API ever sends one without
        if (side.result === null || side.goalsFor === null || side.goalsAgainst === null) continue
        points += POINTS[side.result]
        totalGoalsFor += side.goalsFor
        totalGoalsAgainst += side.goalsAgainst
        stats.push({
            game: stats.length + 1,
            matchday: match.matchday,
            date: match.utcDate,
            opponent: side.opponent.name,
            isHome: side.isHome,
            goalsFor: side.goalsFor,
            goalsAgainst: side.goalsAgainst,
            result: side.result,
            points,
            totalGoalsFor,
            totalGoalsAgainst,
        })
    }
    return stats
}
