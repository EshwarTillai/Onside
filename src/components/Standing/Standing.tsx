import { getRouteApi, Link } from "@tanstack/react-router"
import { useRef, useState, type CSSProperties } from "react"
import { FaArrowUp, FaArrowDown } from "react-icons/fa"
import './Standing.css'
import useDebounce from "../../customHooks/useDebounce"
import type { Row } from "../../types/utils"
import { getZoneFor, getZones } from "../../utils/competitions"
import Podium from "./Podium"
const standings = getRouteApi('/competition/$ligueCode')

// Column names read out when the sort changes
const SORT_LABEL = {
    position: 'rank', played: 'matches played', won: 'wins', draw: 'draws',
    defeat: 'losses', 'goal difference': 'goal difference', points: 'points',
} as const

export default function Standing({code}: {code:string}){
    const [sortKey, setSortKey] = useState<'position'|'points'|'won'|'defeat'|'goal difference'|'draw'|'played'|null>('position')
    const [sortDir, setSortDir] = useState<'asc'|'desc'>('asc')
    const {standingData} = standings.useLoaderData()
    const [searchTerm,setSearchTerm] = useState<string>('')
    const debouncedSearch = useDebounce(searchTerm,500)
    const searchInputRef = useRef<HTMLInputElement>(null)
    const totalTable = standingData.standings.find(s => s.type === "TOTAL")?.table ?? []
    // Zones follow the team's real position, not the row order (which changes with sorting/search)
    const zones = getZones(code, totalTable.length)
    // Leagues show their top 3 on a podium and the rest in the table; the Champions League keeps one table
    const hasPodium = code !== 'CL' && totalTable.length >= 3
    const podiumRows = hasPodium ? totalTable.filter(row => row.position <= 3) : []
    const tableRows = hasPodium ? totalTable.filter(row => row.position > 3) : totalTable
    function getComparator(){
            switch (sortKey) {
                case ('position'):
                        if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.position - b.position
                        }else{
                            return (a:Row, b:Row) => b.position - a.position
                        }
                case ('won'):
                        if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.won - b.won
                        }else{
                            return (a:Row, b:Row) => b.won - a.won
                        }
                case ('draw'):
                        if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.draw - b.draw
                        }else{
                            return (a:Row, b:Row) => b.draw - a.draw 
                        }
                case ('points'):
                        if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.points - b.points
                        }else{
                            return (a:Row, b:Row) => b.points - a.points
                        }
                case ('defeat'):
                        if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.lost - b.lost
                        }else{
                            return (a:Row, b:Row) => b.lost - a.lost
                        }
                case ('goal difference'):
                        if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.goalDifference - b.goalDifference
                        }else{
                            return (a:Row, b:Row) => b.goalDifference - a.goalDifference
                        }
                case ('played'):
                    if(sortDir == 'asc'){
                            return (a:Row, b:Row) => a.playedGames - b.playedGames
                        }else{
                            return (a:Row, b:Row) => b.playedGames - a.playedGames
                        }
                default:return null
            }
            
        
    }
    function handleSort(key: typeof sortKey){
        if (key === sortKey){
            if(sortDir === 'asc'){
                setSortDir('desc')
            }else{
                setSortDir('asc')
            }
        }else{
            setSortKey(key)
            setSortDir('asc')
        }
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

        const comparator = getComparator()
        // Leading/trailing spaces shouldn't make a search fail
        const query = debouncedSearch.trim().toLowerCase()
        const matches = (row: Row) => row.team.name.toLowerCase().includes(query)
        const sortedRows = comparator ? [...tableRows].sort(comparator) : tableRows
        const visibleRows = sortedRows.filter(matches)
        // The podium never filters, but its matching teams count as search results
        const podiumMatches = query === '' ? 0 : podiumRows.filter(matches).length
        const resultCount = visibleRows.length + podiumMatches
        // From the first search on, each new result list (clearing included) appears row by row.
        // Not on the first display: the table already fades in as a whole
        const [revealRows, setRevealRows] = useState(false)
        if (query !== '' && !revealRows) setRevealRows(true)
        // Once a list has appeared, drop the animation: sorting moves the rows in the DOM,
        // which would replay it
        const [revealedFor, setRevealedFor] = useState<string | null>(null)
        const revealing = revealRows && revealedFor !== query

        function clearSearch() {
            setSearchTerm('')
            searchInputRef.current?.focus()
        }
        return(
            <div className={hasPodium ? "standing-layout" : undefined}>
            {hasPodium && <Podium rows={podiumRows} code={code} query={query} />}
            <div className="standing-container" >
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
            <table className='standing-grid'>
                <thead>
                    <tr>
                        <th aria-sort={sortKey === 'position' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} ><button className="standingHeaderColumn rankHeader" onClick={()=>{handleSort('position')}}>Rank {sortKey === 'position' && (sortDir === 'asc' ? <FaArrowUp className="third-color" /> : <FaArrowDown className="third-color" />)}</button></th>
                        <th >Team</th>
                        <th aria-sort={sortKey === 'played' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="standingHeaderColumn" onClick={()=>{handleSort('played')}}> P {sortKey === 'played' && (sortDir === 'asc' ? <FaArrowUp className="third-color" /> : <FaArrowDown className="third-color" />)} </button></th>
                        <th aria-sort={sortKey === 'won' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="standingHeaderColumn" onClick={()=>{handleSort('won')}}>  W {sortKey === 'won' && (sortDir === 'asc' ? <FaArrowUp className="third-color"/> : <FaArrowDown className="third-color"  />)}</button></th>
                        <th aria-sort={sortKey === 'draw' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="standingHeaderColumn" onClick={()=>{handleSort('draw')}}> D {sortKey === 'draw' && (sortDir === 'asc' ? <FaArrowUp className="third-color"/> : <FaArrowDown className="third-color" />)}</button></th>
                        <th aria-sort={sortKey === 'defeat' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="standingHeaderColumn" onClick={()=>{handleSort('defeat')}}>L {sortKey === 'defeat' && (sortDir === 'asc' ? <FaArrowUp className="third-color"/> : <FaArrowDown  className="third-color"/>)}</button></th>
                        <th aria-sort={sortKey === 'goal difference' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="standingHeaderColumn" onClick={()=>{handleSort('goal difference')}}>GD {sortKey === 'goal difference' && (sortDir === 'asc' ? <FaArrowUp  className="third-color"/> : <FaArrowDown className="third-color"/>)}</button></th>
                        <th aria-sort={sortKey === 'points' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}><button className="standingHeaderColumn" onClick={()=>{handleSort('points')}}>Pts {sortKey === 'points' && (sortDir === 'asc' ? <FaArrowUp className="third-color"/> : <FaArrowDown className="third-color"/>)}</button></th>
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
                            <td colSpan={8}>
                                <p>{podiumMatches > 0
                                    ? `No other team matches "${debouncedSearch.trim()}".`
                                    : `No team matches "${debouncedSearch.trim()}".`}</p>
                                <button type="button" className="clear-search" onClick={clearSearch}>Clear search</button>
                            </td>
                        </tr>
                    )}
                    {visibleRows.map((item, index) =>
                        <tr key={item.team.id} className={zoneClass(item.position)} style={{ '--row': Math.min(index, 12) } as CSSProperties}>
                        <td>{item.position}{zoneText(item.position)}</td>
                        <td className="teamName"><Link to="/competition/$ligueCode/team/$teamId" params={{teamId: item.team.id.toString(), ligueCode: code}}><img aria-hidden="true" className="teamLogo" src={item.team.crest}/> {item.team.name} </Link></td>
                        <td> {item.playedGames}</td>
                        <td>{item.won} </td>
                        <td>{item.draw} </td>
                        <td>{item.lost} </td>
                        <td>{item.goalDifference} </td>
                        <td>{item.points} </td>
                        </tr>
                    )}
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
  {sortKey && `Sorted by ${SORT_LABEL[sortKey]}, ${sortDir === 'asc' ? 'ascending' : 'descending'}`}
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
