import { getRouteApi, Link } from "@tanstack/react-router"
import { useRef, useState, type CSSProperties } from "react"
import { FaArrowUp, FaArrowDown } from "react-icons/fa"
import './Standing.css'
import useDebounce from "../../customHooks/useDebounce"
import type { Row } from "../../types/utils"
import { getZoneFor, getZones } from "../../utils/competitions"
import Podium from "./Podium"

const standings = getRouteApi('/competition/$ligueCode')

// The sortable columns, in display order (the team column sits between rank and played).
// `spoken` is read out by screen readers when the sort changes
const COLUMNS = [
    { key: 'position', label: 'Rank', spoken: 'rank', value: (row: Row) => row.position },
    { key: 'played', label: 'P', spoken: 'matches played', value: (row: Row) => row.playedGames },
    { key: 'won', label: 'W', spoken: 'wins', value: (row: Row) => row.won },
    { key: 'draw', label: 'D', spoken: 'draws', value: (row: Row) => row.draw },
    { key: 'lost', label: 'L', spoken: 'losses', value: (row: Row) => row.lost },
    { key: 'goalDifference', label: 'GD', spoken: 'goal difference', value: (row: Row) => row.goalDifference },
    { key: 'points', label: 'Pts', spoken: 'points', value: (row: Row) => row.points },
] as const

type Column = typeof COLUMNS[number]
type SortKey = Column['key']
type SortDir = 'asc' | 'desc'

const [RANK_COLUMN, ...STAT_COLUMNS] = COLUMNS

export default function Standing({ code }: { code: string }) {
    const { standingData } = standings.useLoaderData()
    const [sortKey, setSortKey] = useState<SortKey>('position')
    const [sortDir, setSortDir] = useState<SortDir>('asc')
    const [searchTerm, setSearchTerm] = useState('')
    const debouncedSearch = useDebounce(searchTerm, 500)
    const searchInputRef = useRef<HTMLInputElement>(null)
    // From the first search on, each new result list (clearing included) appears row by row.
    // Not on the first display: the table already fades in as a whole
    const [revealRows, setRevealRows] = useState(false)
    // Once a list has appeared, drop the animation: sorting moves the rows in the DOM, which would replay it
    const [revealedFor, setRevealedFor] = useState<string | null>(null)

    const totalTable = standingData.standings.find(s => s.type === "TOTAL")?.table ?? []
    // Zones follow the team's real position, not the row order (which changes with sorting/search)
    const zones = getZones(code, totalTable.length)
    // Leagues show their top 3 on a podium and the rest in the table; the Champions League keeps one table
    const hasPodium = code !== 'CL' && totalTable.length >= 3
    const podiumRows = hasPodium ? totalTable.filter(row => row.position <= 3) : []
    const tableRows = hasPodium ? totalTable.filter(row => row.position > 3) : totalTable

    // Leading/trailing spaces shouldn't make a search fail
    const query = debouncedSearch.trim().toLowerCase()
    const matches = (row: Row) => row.team.name.toLowerCase().includes(query)
    const sortColumn = COLUMNS.find(column => column.key === sortKey) ?? RANK_COLUMN
    const direction = sortDir === 'asc' ? 1 : -1
    const visibleRows = [...tableRows]
        .sort((a, b) => direction * (sortColumn.value(a) - sortColumn.value(b)))
        .filter(matches)
    // The podium never filters, but its matching teams count as search results
    const podiumMatches = query === '' ? 0 : podiumRows.filter(matches).length
    const resultCount = visibleRows.length + podiumMatches

    if (query !== '' && !revealRows) setRevealRows(true)
    const revealing = revealRows && revealedFor !== query

    // Same column again flips the direction; a new column starts ascending
    function handleSort(key: SortKey) {
        if (key === sortKey) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
        } else {
            setSortKey(key)
            setSortDir('asc')
        }
    }

    function clearSearch() {
        setSearchTerm('')
        searchInputRef.current?.focus()
    }

    function zoneClass(position: number) {
        const zone = getZoneFor(position, zones)
        const classes = [zone ? `zone-${zone.kind}` : '', position === 1 ? 'is-leader' : ''].filter(Boolean)
        return classes.length ? classes.join(' ') : undefined
    }

    function zoneText(position: number) {
        const zone = getZoneFor(position, zones)
        return zone ? <span className="visually-hidden">, {zone.label}</span> : null
    }

    function sortHeader(column: Column, className = "standingHeaderColumn") {
        const active = column.key === sortKey
        return (
            <th key={column.key} aria-sort={active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                <button className={className} onClick={() => handleSort(column.key)}>
                    {column.label}
                    {active && (sortDir === 'asc' ? <FaArrowUp className="third-color" /> : <FaArrowDown className="third-color" />)}
                </button>
            </th>
        )
    }

    return (
        <div className={hasPodium ? "standing-layout" : undefined}>
            {hasPodium && <Podium rows={podiumRows} code={code} query={query} />}
            <div className="standing-container">
                <input
                    id="searchInput"
                    name="searchInput"
                    className="searchInput"
                    placeholder="Name"
                    aria-label="Search a team"
                    ref={searchInputRef}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div
                    className="standing-scroll"
                    role="region"
                    aria-label="Standings table, scroll horizontally to see more columns"
                    tabIndex={0}
                >
                    <table className="standing-grid">
                        <thead>
                            <tr>
                                {sortHeader(RANK_COLUMN, "standingHeaderColumn rankHeader")}
                                <th>Team</th>
                                {STAT_COLUMNS.map(column => sortHeader(column))}
                            </tr>
                        </thead>
                        {/* A new key per search remounts the rows, which replays their entrance */}
                        <tbody
                            key={revealRows ? query : 'initial'}
                            className={revealing ? 'rows-reveal' : undefined}
                            onAnimationEnd={(e) => { if (e.target === e.currentTarget.lastElementChild) setRevealedFor(query) }}
                        >
                            {visibleRows.length === 0 && query !== '' && (
                                <tr className="empty-search">
                                    <td colSpan={COLUMNS.length + 1}>
                                        <p>{podiumMatches > 0
                                            ? `No other team matches "${debouncedSearch.trim()}".`
                                            : `No team matches "${debouncedSearch.trim()}".`}</p>
                                        <button type="button" className="clear-search" onClick={clearSearch}>Clear search</button>
                                    </td>
                                </tr>
                            )}
                            {visibleRows.map((row, index) => (
                                <tr key={row.team.id} className={zoneClass(row.position)} style={{ '--row': Math.min(index, 12) } as CSSProperties}>
                                    <td>{row.position}{zoneText(row.position)}</td>
                                    <td className="teamName">
                                        <Link to="/competition/$ligueCode/team/$teamId" params={{ teamId: row.team.id.toString(), ligueCode: code }}>
                                            <img aria-hidden="true" className="teamLogo" src={row.team.crest} /> {row.team.name}
                                        </Link>
                                    </td>
                                    {STAT_COLUMNS.map(column => <td key={column.key}>{column.value(row)}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {zones.length > 0 && (
                    <ul className="zone-legend" aria-label="Table zones">
                        {zones.map(zone => (
                            <li key={zone.kind}>
                                <i className={`zone-swatch zone-${zone.kind}`} aria-hidden="true" />
                                {zone.label}
                            </li>
                        ))}
                    </ul>
                )}
                <div aria-live="polite" className="visually-hidden">
                    {`Sorted by ${sortColumn.spoken}, ${sortDir === 'asc' ? 'ascending' : 'descending'}`}
                </div>
                {/* Search result count, only while searching (after the debounce, not on every keystroke) */}
                <div aria-live="polite" className="visually-hidden">
                    {query !== '' && (resultCount === 0
                        ? 'No team found'
                        : `${resultCount} ${resultCount === 1 ? 'team' : 'teams'} found`)}
                </div>
            </div>
        </div>
    )
}
