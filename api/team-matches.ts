import { isSupportedCompetition } from "./_competitions.js";
export const config = {
    runtime: "edge",  
};
export default async function handler(request:Request):Promise<Response> {
    const {searchParams} = new URL(request.url, "http://localhost")
    const base_url = "https://api.football-data.org"
    const id = searchParams.get('id')
    const competition = searchParams.get('competition')
    if (!id) {      
        return new Response(JSON.stringify({ error: "Missing team id" }), { status: 400, headers: { "Content-Type": "application/json" } })
    }
    if (competition !== null && !isSupportedCompetition(competition)) {
        return new Response(JSON.stringify({ error: "The given championship does not exist" }), { status: 404, headers: { "Content-Type": "application/json" } })
    }
    try {
        // All the team's matches of the season, unfiltered: the same single request also tells
        // which competitions the team plays (e.g. its league and the Champions League)
        const response = await fetch(`${base_url}/v4/teams/${encodeURIComponent(id)}/matches`,
            {
                headers: {
                    "X-Auth-Token": process.env.FOOTBALL_DATA_API_KEY ?? "",
                },
            }
        )

        if (!response.ok){
            return new Response(JSON.stringify({error: `Error with the status ${response.status}` }), {status:response.status,  headers: {"Content-Type": "application/json"}})
        }else {
           const result = await response.json() as { matches: { status: string, competition: { code: string } }[] }
           // Supported competitions with at least one match this season (played or scheduled)
           const competitions = [...new Set(result.matches.map((match) => match.competition.code))]
               .filter((code) => isSupportedCompetition(code))
           // Optional filter on one competition, done here rather than by the API (see above)
           const matches = competition ? result.matches.filter((match) => match.competition.code === competition) : result.matches
           const history = matches.filter((match) => match.status === "FINISHED")
           const fixtures = matches.filter((match) => match.status !== "FINISHED")
            return new Response(JSON.stringify({ history, fixtures, competitions }), {
                headers: { "Content-Type": "application/json" },
            })

        }
    }
    catch(error){
                    return new Response(JSON.stringify({error: `Error with the message ${error}` }), {status:500,  headers: {"Content-Type": "application/json"}})

    }
}