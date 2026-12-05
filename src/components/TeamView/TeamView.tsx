import type { Match, Team, TeamMatchesResponse } from "../../types/utils"
import './TeamView.css'

type Result = 'W' | 'D' | 'L'

const RESULT_LABEL: Record<Result, string> = { W: 'Win', D: 'Draw', L: 'Loss' }

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

// Everything a row needs, seen from the selected team's side
function fromTeamSide(match: Match, teamId: number) {
    const isHome = match.homeTeam.id === teamId
    const opponent = isHome ? match.awayTeam : match.homeTeam
    const goalsFor = isHome ? match.score.fullTime.home : match.score.fullTime.away
    const goalsAgainst = isHome ? match.score.fullTime.away : match.score.fullTime.home
    let result: Result | null = null
    if (goalsFor !== null && goalsAgainst !== null) {
        result = goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D'
    }
    return { isHome, opponent, goalsFor, goalsAgainst, result }
}

function OpponentCell({ opponent }: { opponent: Team }) {
    return (
        <td className="opponent">
            <img aria-hidden="true" alt="" className="teamLogo" src={opponent.crest} />
            {opponent.name}
        </td>
    )
}

export default function TeamView({ teamId, team, matches }: { teamId: number, team: Team | null, matches: TeamMatchesResponse }) {
    // Most recent result first, next fixture first
    const history = [...matches.history].sort((a, b) => b.utcDate.localeCompare(a.utcDate))
    const fixtures = [...matches.fixtures].sort((a, b) => a.utcDate.localeCompare(b.utcDate))

    return (
        <div className="team-view">
            <header className="team-header">
                {team && <img aria-hidden="true" alt="" className="team-crest" src={team.crest} />}
                <h1>{team?.name ?? `Team ${teamId}`}</h1>
            </header>

            <section aria-labelledby="results-title">
                <h2 id="results-title">Results</h2>
                {history.length === 0 ? (
                    <p className="empty-state">No matches played yet this season.</p>
                ) : (
                    <div className="match-scroll" role="region" aria-labelledby="results-title" tabIndex={0}>
                        <table className="match-table">
                            <thead>
                                <tr>
                                    <th scope="col">Date</th>
                                    <th scope="col"><abbr title="Home or away">H/A</abbr></th>
                                    <th scope="col">Opponent</th>
                                    <th scope="col">Score</th>
                                    <th scope="col">Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map(match => {
                                    const { isHome, opponent, goalsFor, goalsAgainst, result } = fromTeamSide(match, teamId)
                                    return (
                                        <tr key={match.id}>
                                            <td><time dateTime={match.utcDate}>{dateFormat.format(new Date(match.utcDate))}</time></td>
                                            <td><abbr title={isHome ? 'Home' : 'Away'}>{isHome ? 'H' : 'A'}</abbr></td>
                                            <OpponentCell opponent={opponent} />
                                            <td className="score">{goalsFor ?? '-'} – {goalsAgainst ?? '-'}</td>
                                            <td>
                                                {result && <abbr className={`result-badge result-${result}`} title={RESULT_LABEL[result]}>{result}</abbr>}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section aria-labelledby="fixtures-title">
                <h2 id="fixtures-title">Upcoming fixtures</h2>
                {fixtures.length === 0 ? (
                    <p className="empty-state">No upcoming fixtures.</p>
                ) : (
                    <div className="match-scroll" role="region" aria-labelledby="fixtures-title" tabIndex={0}>
                        <table className="match-table">
                            <thead>
                                <tr>
                                    <th scope="col">Date</th>
                                    <th scope="col">Kick-off</th>
                                    <th scope="col"><abbr title="Home or away">H/A</abbr></th>
                                    <th scope="col">Opponent</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fixtures.map(match => {
                                    const { isHome, opponent } = fromTeamSide(match, teamId)
                                    const date = new Date(match.utcDate)
                                    return (
                                        <tr key={match.id}>
                                            <td><time dateTime={match.utcDate}>{dateFormat.format(date)}</time></td>
                                            <td>{timeFormat.format(date)}</td>
                                            <td><abbr title={isHome ? 'Home' : 'Away'}>{isHome ? 'H' : 'A'}</abbr></td>
                                            <OpponentCell opponent={opponent} />
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    )
}
