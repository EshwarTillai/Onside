export type ZoneKind = 'qualify' | 'playoff' | 'out'

export interface Zone {
    kind: ZoneKind,   // drives the marker color (see .zone-* in Standing.css)
    label: string,    // shown in the legend and read by screen readers on each row
    from: number,     // first position, 1-based
    to: number,       // last position, inclusive
}

// Table zones per competition. Leagues keep the generic "top 4 / bottom 3" for now
// (exact rules differ: relegation play-offs in BL1/FL1, etc.).
function leagueZones(teams: number): Zone[] {
    return [
        { kind: 'qualify', label: 'Champions League', from: 1, to: 4 },
        { kind: 'out', label: 'Relegation', from: teams - 2, to: teams },
    ]
}

const CHAMPIONS_LEAGUE_ZONES: Zone[] = [
    { kind: 'qualify', label: 'Round of 16', from: 1, to: 8 },
    { kind: 'playoff', label: 'Knockout play-offs', from: 9, to: 24 },
    { kind: 'out', label: 'Eliminated', from: 25, to: 36 },
]

export function getZones(competitionCode: string, teams: number): Zone[] {
    return competitionCode === 'CL' ? CHAMPIONS_LEAGUE_ZONES : leagueZones(teams)
}

export function getZoneFor(position: number, zones: Zone[]): Zone | undefined {
    return zones.find(zone => position >= zone.from && position <= zone.to)
}

// Stages where a match gives league points (used by the cumulative chart)
export const POINTS_STAGES = ['REGULAR_SEASON', 'LEAGUE_STAGE']
