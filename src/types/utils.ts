export interface Team {
  "id": number,
  "name": string,
  "shortName": string,
  "tla": string,
  "crest": string
}

export interface Row {
    "position": number,
    "team":Team,
    "playedGames": number,
    "form": string,
    "won": number,
    "draw": number,
    "lost": number,
    "points": number,
    "goalsFor": number,
    "goalsAgainst": number,
    "goalDifference": number
}
export interface Standing  {
            "stage": string,
            "type": string,
            "group": null | string,
            "table": Row[],
}

export interface StandingsResponse {
  "filters": {
        "season": string
    },
    standings: Standing[],
    competition:{
        name:string
    }
}

export interface Match {
  id: number,
  utcDate: string,
  status: string,
  matchday: number | null,
  stage: string,
  homeTeam: Team,
  awayTeam: Team,
  score: {
    winner: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null,
    duration: "REGULAR" | "EXTRA_TIME" | "PENALTY_SHOOTOUT",
    fullTime: {
      home: number | null,
      away: number | null
    }
  }
}

export interface TeamMatchesResponse {
  history: Match[],
  fixtures: Match[],
  competitions: string[] // codes of the supported competitions the team plays this season, e.g. ["PL", "CL"]
}
