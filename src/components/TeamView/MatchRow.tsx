import type { Match, Team } from "../../types/utils"

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

function Side({ team, isPageTeam, align }: { team: Team, isPageTeam: boolean, align: 'home' | 'away' }) {
    return (
        <span className={`match-side match-side--${align}${isPageTeam ? ' is-page-team' : ''}`}>
            <img aria-hidden="true" alt="" className="match-crest" src={team.crest} />
            <span className="match-team" title={team.name}>{team.shortName || team.name}</span>
        </span>
    )
}

// One upcoming match: home team on the left, date and kick-off in the middle, away team on the right
export default function MatchRow({ match, teamId }: { match: Match, teamId: number }) {
    const date = new Date(match.utcDate)
    return (
        <li className="match-row">
            <Side team={match.homeTeam} isPageTeam={match.homeTeam.id === teamId} align="home" />
            <span className="match-center">
                <time className="match-date" dateTime={match.utcDate}>{dateFormat.format(date)}</time>
                <span className="match-meta">{timeFormat.format(date)}</span>
            </span>
            <Side team={match.awayTeam} isPageTeam={match.awayTeam.id === teamId} align="away" />
        </li>
    )
}
