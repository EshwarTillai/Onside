export interface League {
    code: string,               // football-data.org competition code, used in the /competition/$ligueCode route
    name: string,
    country: string,
    crest: string,
}

export interface MapLeague extends League {
    mapId: string,               // feature id in src/assets/world.topo.json (Natural Earth GU_A3 code)
    logoAt: [number, number],    // [longitude, latitude] of the crest on the map, set by hand
                                 // (a computed centroid lands badly, e.g. on France or Italy's boot)
}

const crest = (code: string) => `https://crests.football-data.org/${code}.png`

export const MAP_LEAGUES: MapLeague[] = [
    { code: 'PL', name: 'Premier League', country: 'England', crest: crest('PL'), mapId: 'ENG', logoAt: [-1.6, 52.6] },
    { code: 'FL1', name: 'Ligue 1', country: 'France', crest: crest('FL1'), mapId: 'FXX', logoAt: [2.4, 46.8] },
    { code: 'PD', name: 'La Liga', country: 'Spain', crest: crest('PD'), mapId: 'ESP', logoAt: [-3.7, 40.2] },
    { code: 'SA', name: 'Serie A', country: 'Italy', crest: crest('SA'), mapId: 'ITA', logoAt: [12.6, 42.9] },
    { code: 'BL1', name: 'Bundesliga', country: 'Germany', crest: crest('BL1'), mapId: 'DEU', logoAt: [10.3, 51.1] },
]

// Not tied to one country: its crest sits in the Atlantic, left of France,
// and hovering it lights up every UEFA country
export const CHAMPIONS_LEAGUE: League & { logoAt: [number, number], logoAtSmallScreen: [number, number] } = {
    code: 'CL', name: 'Champions League', country: 'Europe', crest: crest('CL'),
    logoAt: [-11, 46],
    logoAtSmallScreen: [-6.8, 46.4], // Bay of Biscay: the mobile frame is tighter, -11 would sit in its faded edge
}

// Competition codes the app has pages for (same list as api/_competitions.ts)
export function isCompetitionCode(code: string): boolean {
    return code === CHAMPIONS_LEAGUE.code || MAP_LEAGUES.some(league => league.code === code)
}

// Natural Earth map units outside the "Europe" continent that are UEFA members (or part of one)
export const UEFA_OUTSIDE_EUROPE = ['TUR', 'CYP', 'CYN', 'ISR', 'GEG', 'ARM', 'AZE', 'KAZ', 'PMD', 'PAZ']
