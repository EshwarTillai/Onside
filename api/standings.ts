import { isSupportedCompetition } from "./_competitions.js";
import { json } from "./_http.js";

const BASE_URL = "https://api.football-data.org"

// Web-standard handler on the default Node.js runtime (the Edge runtime is deprecated on Vercel)
export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url, "http://localhost")
    const competition = searchParams.get("competition")
    if (!isSupportedCompetition(competition)) {
        return json({ error: "The given championship does not exist" }, { status: 404 })
    }
    try {
        const response = await fetch(`${BASE_URL}/v4/competitions/${competition}/standings`, {
            headers: { "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY ?? "" },
        })
        if (!response.ok) {
            return json({ error: `Error with the status: ${response.status}` }, { status: response.status })
        }
        return json(await response.json(), { cache: true })
    } catch (error) {
        return json({ error: `An error occured: ${error}` }, { status: 500 })
    }
}
