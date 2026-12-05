import { isSupportedCompetition } from "./_competitions.js";
import { json } from "./_http.js";

const BASE_URL = "https://api.football-data.org"

// Web-standard handler on the default Node.js runtime (the Edge runtime is deprecated on Vercel)
export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url, "http://localhost")
    const id = searchParams.get("id")
    const competition = searchParams.get("competition")
    if (!id) {
        return json({ error: "Missing team id" }, { status: 400 })
    }
    if (competition !== null && !isSupportedCompetition(competition)) {
        return json({ error: "The given championship does not exist" }, { status: 404 })
    }
    try {
        // All the team's matches of the season, unfiltered: the same single request also tells
        // which competitions the team plays (e.g. its league and the Champions League)
        const response = await fetch(`${BASE_URL}/v4/teams/${encodeURIComponent(id)}/matches`, {
            headers: { "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY ?? "" },
        })
        if (!response.ok) {
            return json({ error: `Error with the status ${response.status}` }, { status: response.status })
        }
        const result = await response.json() as { matches: { status: string, competition: { code: string } }[] }
        // Supported competitions with at least one match this season (played or scheduled)
        const competitions = [...new Set(result.matches.map((match) => match.competition.code))]
            .filter((code) => isSupportedCompetition(code))
        // Optional filter on one competition, done here rather than by the API (see above)
        const matches = competition ? result.matches.filter((match) => match.competition.code === competition) : result.matches
        const history = matches.filter((match) => match.status === "FINISHED")
        const fixtures = matches.filter((match) => match.status !== "FINISHED")
        return json({ history, fixtures, competitions }, { cache: true })
    } catch (error) {
        return json({ error: `Error with the message ${error}` }, { status: 500 })
    }
}
