import { getRouteApi, Link } from "@tanstack/react-router"
import { useState } from "react"
import { FaArrowUp, FaArrowDown } from "react-icons/fa"
import './Standing.css'
import useDebounce from "../../customHooks/useDebounce"
import type { Row } from "../../types/utils"
import { getZoneFor, getZones } from "../../utils/competitions"
const standings = getRouteApi('/competition/$ligueCode')

export default function Standing({code}: {code:string}){
    const [sortKey, setSortKey] = useState<'position'|'points'|'won'|'defeat'|'goal difference'|'draw'|'played'|null>('position')
    const [sortDir, setSortDir] = useState<'asc'|'desc'>('asc')
    const {standingData} = standings.useLoaderData()
    const [searchTerm,setSearchTerm] = useState<string>('')
    const debouncedSearch = useDebounce(searchTerm,500)
    const totalTable = standingData.standings.find(s => s.type === "TOTAL")?.table ?? []
    // Zones follow the team's real position, not the row order (which changes with sorting/search)
    const zones = getZones(code, totalTable.length)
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
        return(
            <div className="standing-container " >
                <input
                id="searchInput"
                name="searchInput"
                className="searchInput"
                placeholder="Name"
                aria-label="Search a team"
                onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div
  className="standing-scroll"
  role="region"
  aria-label="Classement, défiler horizontalement pour voir plus de colonnes"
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
                <tbody>
                    {standingData.standings.filter(e => e.type ==="TOTAL").map(x =>
                    (comparator ?   [...x.table].sort(comparator) :
                    x.table).filter(filterItem => filterItem.team.name.toLowerCase().includes(debouncedSearch.toLowerCase())).map(item => 
                        <tr key={item.team.id} className={zoneClass(item.position)}> 
                        <td>{item.position}{zoneText(item.position)}</td>
                        <td className="teamName"><Link to="/competition/$ligueCode/team/$teamId" params={{teamId: item.team.id.toString(), ligueCode: code}}><img aria-hidden="true" className="teamLogo" src={item.team.crest}/> {item.team.name} </Link></td>
                        <td> {item.playedGames}</td>
                        <td>{item.won} </td>
                        <td>{item.draw} </td>
                        <td>{item.lost} </td>
                        <td>{item.goalDifference} </td>
                        <td>{item.points} </td>
                        </tr>
                    )
                    ) 
                }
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
  {sortKey && `Trié par ${sortKey}, ordre ${sortDir === 'asc' ? 'croissant' : 'décroissant'}`}
</div>
            </div>
        )
}
