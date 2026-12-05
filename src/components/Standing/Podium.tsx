import { Link } from "@tanstack/react-router"
import type { Row } from "../../types/utils"
import './Podium.css'

const PLACES = ['1st', '2nd', '3rd']

// The top 3 of the real table, drawn as a podium (2nd, 1st, 3rd from left to right).
// It ignores sorting and search: while searching, a matching team is highlighted and the others dimmed.
export default function Podium({ rows, code, query }: { rows: Row[], code: string, query: string }) {
    // Visual order on the podium; the DOM keeps the real order (1st first) for screen readers
    const steps = [...rows].sort((a, b) => a.position - b.position)
    const isMatch = (row: Row) => query !== '' && row.team.name.toLowerCase().includes(query)
    const anyMatch = steps.some(isMatch)

    return (
        <ol className="podium" aria-label="Top 3">
            {steps.map(row => {
                const classes = [
                    'podium-step',
                    `podium-step--${row.position}`,
                    isMatch(row) ? 'is-match' : '',
                    anyMatch && !isMatch(row) ? 'is-dimmed' : '',
                ].filter(Boolean).join(' ')
                return (
                    <li key={row.team.id} className={classes}>
                        <Link
                            className="podium-link"
                            to="/competition/$ligueCode/team/$teamId"
                            params={{ teamId: row.team.id.toString(), ligueCode: code }}
                        >
                            <img className="podium-crest" src={row.team.crest} alt="" />
                            <span className="podium-team">{row.team.shortName || row.team.name}</span>
                            <div className="podium-block">
                                <span className="podium-rank" aria-label={`${PLACES[row.position - 1]} place`}>{row.position}</span>
                                <span className="podium-points">{row.points}<small> pts</small></span>
                                <dl className="podium-stats">
                                    <div><dt>W</dt><dd>{row.won}</dd></div>
                                    <div><dt>D</dt><dd>{row.draw}</dd></div>
                                    <div><dt>L</dt><dd>{row.lost}</dd></div>
                                </dl>
                                <dl className="podium-stats podium-stats--secondary">
                                    <div><dt>GD</dt><dd>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</dd></div>
                                    <div><dt>P</dt><dd>{row.playedGames}</dd></div>
                                </dl>
                            </div>
                        </Link>
                    </li>
                )
            })}
        </ol>
    )
}
