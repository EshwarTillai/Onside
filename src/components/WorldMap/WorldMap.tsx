import { memo, useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useNavigate, useRouter } from '@tanstack/react-router'
import { geoEqualEarth, geoPath } from 'd3-geo'
import { feature, merge } from 'topojson-client'
import type { GeometryCollection, GeometryObject, MultiPolygon, Polygon, Topology } from 'topojson-specification'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import worldTopo from '../../assets/world.topo.json'
import { CHAMPIONS_LEAGUE, MAP_LEAGUES, UEFA_OUTSIDE_EUROPE, type League } from '../../utils/leagues'
import { useMediaQuery } from '../../customHooks/useMediaQuery'
import './WorldMap.css'

// ---- Static geometry: the map data never changes, so everything is computed once at module load ----

type CountryProps = { id: string, name: string, continent: string }
type Box = [number, number, number, number]        // SVG viewBox: x, y, width, height
type Bounds = [[number, number], [number, number]] // [[left, top], [right, bottom]]

const MAP_WIDTH = 1000
const ZOOM_MS = 650

const topology = worldTopo as unknown as Topology<{ countries: GeometryCollection<CountryProps> }>
const countries = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, CountryProps>
const isLeagueCountry = (f: Feature<Geometry, CountryProps>) => MAP_LEAGUES.some(l => l.mapId === f.properties.id)
// Countries lit up in blue when the Champions League crest is hovered
const isUefa = ({ continent, id }: CountryProps) => continent === 'Europe' || UEFA_OUTSIDE_EUROPE.includes(id)
const isUefaCountry = (f: Feature<Geometry, CountryProps>) => isUefa(f.properties)

// The whole world is drawn (Equal Earth, Greenwich meridian in the middle); the viewBox then frames Europe
const projection = geoEqualEarth().fitWidth(MAP_WIDTH, countries)
const toPath = geoPath(projection)

// viewBox around some bounds, with a margin, stretched to the wanted width/height ratio
function frame([[x0, y0], [x1, y1]]: Bounds, margin: number, ratio: number): Box {
    let width = (x1 - x0) * margin
    let height = (y1 - y0) * margin
    if (width / height > ratio) height = width / ratio
    else width = height * ratio
    return [(x0 + x1 - width) / 2, (y0 + y1 - height) / 2, width, height]
}

// Only the European part of a country, for framing: Spain's Canary Islands (lat ~28) would
// otherwise stretch the Europe view and the zoom on Spain far into the Atlantic.
const EUROPE_MIN_LAT = 35.8
function europeanPart(country: Feature<Geometry, CountryProps>): Feature<Geometry, CountryProps> {
    if (country.geometry.type !== 'MultiPolygon') return country
    const polygons = country.geometry.coordinates.filter(polygon => polygon[0].some(([, lat]) => lat > EUROPE_MIN_LAT))
    return { ...country, geometry: { type: 'MultiPolygon', coordinates: polygons } }
}

const leagueCountries = MAP_LEAGUES.map(league => countries.features.find(f => f.properties.id === league.mapId)!)

// Large screens: a wide frame centred on France (the middle of the 5 league countries)
// (the Americas and Asia fall outside it). The map is as wide as the screen, its height follows.
const WIDE_WIDTH = 200   // share of the 1000-wide world shown
const WIDE_RATIO = 2.4   // width / height
const [wideCenterX, wideCenterY] = projection([2.5, 46.5])!
const WIDE_BOX: Box = [wideCenterX - WIDE_WIDTH / 2, wideCenterY - WIDE_WIDTH / WIDE_RATIO / 2, WIDE_WIDTH, WIDE_WIDTH / WIDE_RATIO]

// The 5 league countries together (their European part)
const LEAGUES_BOUNDS = toPath.bounds({ type: 'FeatureCollection', features: leagueCountries.map(europeanPart) }) as Bounds

// Small screens: tighter, framed on the 5 league countries
const EUROPE_BOX = frame(LEAGUES_BOUNDS, 1.12, 800 / 680)

// Outer outline of all UEFA countries merged into one shape: blurred, it makes the glow around Europe
// The Azores stay blue but get no halo: alone in the Atlantic, it looked like a stray dot
const NO_GLOW = ['PAZ']
const isUefaPolygon = (g: GeometryObject<CountryProps>): g is Polygon<CountryProps> | MultiPolygon<CountryProps> =>
    (g.type === 'Polygon' || g.type === 'MultiPolygon')
    && isUefa(g.properties as CountryProps)
    && !NO_GLOW.includes((g.properties as CountryProps).id)
const UEFA_OUTLINE = toPath(merge(topology, topology.objects.countries.geometries.filter(isUefaPolygon))) ?? ''

const BACKGROUND = countries.features
    .filter(f => !isLeagueCountry(f))
    .map(f => ({ id: f.properties.id, d: toPath(f) ?? '', uefa: isUefaCountry(f) }))

// Anything the map can open: a league (its country) or the Champions League (the 5 countries)
interface MapEntry {
    league: League,
    bounds: Bounds,                  // what the click zooms on
    badge: { x: number, y: number }, // crest position
}

const LEAGUE_ENTRIES = MAP_LEAGUES.map((league, i): MapEntry & { d: string } => {
    const country = leagueCountries[i]
    const [x, y] = projection(league.logoAt)!
    return {
        league,
        d: toPath(country) ?? '',
        bounds: toPath.bounds(europeanPart(country)) as Bounds,
        badge: { x, y },
    }
})

const toPoint = (lonLat: [number, number]) => {
    const [x, y] = projection(lonLat)!
    return { x, y }
}
const CL_ENTRY: MapEntry = { league: CHAMPIONS_LEAGUE, bounds: LEAGUES_BOUNDS, badge: toPoint(CHAMPIONS_LEAGUE.logoAt) }
const CL_BADGE_SMALL_SCREEN = toPoint(CHAMPIONS_LEAGUE.logoAtSmallScreen)

const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2

// The ~200 countries that can't be clicked, and the glow around Europe. Memoized: hovering a league
// re-renders the map, but this layer only depends on the visible width (desktop or mobile frame).
// Its hover looks (blue Europe, glow) come from CSS classes on the map's root element.
const MapBackground = memo(function MapBackground({ visibleWidth }: { visibleWidth: number }) {
    return (
        <>
            <defs>
                {/* Blur in map units: scaled on the visible width so the glow looks the same on desktop and mobile */}
                <filter id='europe-glow' x='-20%' y='-20%' width='140%' height='140%'>
                    <feGaussianBlur stdDeviation={visibleWidth * 0.012} />
                </filter>
            </defs>
            {/* Under the countries: only its blurred edge shows, as a halo around Europe */}
            <path className='map-europe-glow' d={UEFA_OUTLINE} filter='url(#europe-glow)' aria-hidden='true' />

            <g aria-hidden='true'>
                {BACKGROUND.map(country => (
                    <path key={country.id} className={`map-country${country.uefa ? ' map-country--uefa' : ''}`} d={country.d} />
                ))}
            </g>
        </>
    )
})

// ---- Component ----

export default function WorldMap() {
    const navigate = useNavigate()
    const router = useRouter()
    const isSmallScreen = useMediaQuery('(max-width: 640px)')
    const svgRef = useRef<SVGSVGElement>(null)
    const frameId = useRef(0)
    const [hovered, setHovered] = useState<League | null>(null)
    const [selected, setSelected] = useState<string | null>(null)

    const baseBox = isSmallScreen ? EUROPE_BOX : WIDE_BOX
    // Crest radius as a share of the visible width (the map is ~1300-1900px wide on desktop, ~360px on mobile)
    const badgeRadius = baseBox[2] * (isSmallScreen ? 0.03 : 0.014)
    const clRadius = badgeRadius * 1.3
    const clBadge = isSmallScreen ? CL_BADGE_SMALL_SCREEN : CL_ENTRY.badge
    const clActive = hovered?.code === CHAMPIONS_LEAGUE.code || selected === CHAMPIONS_LEAGUE.code

    // Stop the zoom animation if the page is left mid-way
    useEffect(() => () => cancelAnimationFrame(frameId.current), [])

    function openLeague(league: League) {
        navigate({ to: '/competition/$ligueCode', params: { ligueCode: league.code }, viewTransition: true })
    }

    function handleClick(event: MouseEvent, entry: MapEntry) {
        // Ctrl/Cmd/Shift/middle click: let the browser open the link in a new tab as usual
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault() // the router's Link skips its own navigation when the default is prevented
        if (selected) return

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            openLeague(entry.league)
            return
        }

        setSelected(entry.league.code)
        // Fetch the standings while the zoom plays, so the table is often ready when it ends
        router.preloadRoute({ to: '/competition/$ligueCode', params: { ligueCode: entry.league.code } }).catch(() => {})

        // Animate the viewBox from the current view to the clicked country (or the 5 for the Champions League), then navigate.
        // The attribute is set directly: no React re-render per frame.
        const target = frame(entry.bounds, 1.3, baseBox[2] / baseBox[3])
        const start = performance.now()
        const step = (now: number) => {
            const t = Math.min((now - start) / ZOOM_MS, 1)
            const k = easeInOutCubic(t)
            const box = baseBox.map((from, i) => from + (target[i] - from) * k)
            svgRef.current?.setAttribute('viewBox', box.join(' '))
            if (t < 1) frameId.current = requestAnimationFrame(step)
            else openLeague(entry.league)
        }
        frameId.current = requestAnimationFrame(step)
    }

    // Shared by the map links and the mobile chips, so both highlight the country
    const interactions = (entry: MapEntry) => ({
        onClick: (event: MouseEvent) => handleClick(event, entry),
        onMouseEnter: () => setHovered(entry.league),
        onMouseLeave: () => setHovered(null),
        onFocus: () => setHovered(entry.league),
        onBlur: () => setHovered(null),
    })

    const stateClass = (code: string) =>
        (hovered?.code === code ? ' is-hovered' : '') + (selected === code ? ' is-selected' : '')

    return (
        <div className={`world-map${selected ? ' is-zooming' : ''}${clActive ? ' is-cl-active' : ''}`}>
            <svg
                ref={svgRef}
                className='world-map-svg'
                viewBox={baseBox.join(' ')}
                role='group'
                aria-label='Map of Europe: pick a competition'
            >
                <MapBackground visibleWidth={baseBox[2]} />

                {LEAGUE_ENTRIES.map(entry => {
                    const { badge } = entry
                    const crestSize = badgeRadius * 1.56
                    return (
                        <Link
                            key={entry.league.code}
                            to='/competition/$ligueCode'
                            params={{ ligueCode: entry.league.code }}
                            className={`map-league${stateClass(entry.league.code)}`}
                            aria-label={`${entry.league.name}, ${entry.league.country}`}
                            {...interactions(entry)}
                        >
                            <path className='map-country map-country--league map-country--uefa' d={entry.d} />
                            <g transform={`translate(${badge.x} ${badge.y})`}>
                                <g className='map-badge'>
                                    <circle r={badgeRadius} />
                                    <image
                                        href={entry.league.crest}
                                        x={-crestSize / 2}
                                        y={-crestSize / 2}
                                        width={crestSize}
                                        height={crestSize}
                                        preserveAspectRatio='xMidYMid meet'
                                    />
                                </g>
                            </g>
                        </Link>
                    )
                })}

                {/* Champions League: in the Atlantic, left of France, with its name (the crest alone is hard to read) */}
                <Link
                    to='/competition/$ligueCode'
                    params={{ ligueCode: CHAMPIONS_LEAGUE.code }}
                    className={`map-league map-league--cl${stateClass(CHAMPIONS_LEAGUE.code)}`}
                    aria-label={CHAMPIONS_LEAGUE.name}
                    {...interactions(CL_ENTRY)}
                >
                    <g transform={`translate(${clBadge.x} ${clBadge.y})`}>
                        <g className='map-badge'>
                            <circle r={clRadius} />
                            <image
                                href={CHAMPIONS_LEAGUE.crest}
                                x={-clRadius * 0.75}
                                y={-clRadius * 0.75}
                                width={clRadius * 1.5}
                                height={clRadius * 1.5}
                                preserveAspectRatio='xMidYMid meet'
                            />
                        </g>
                        <text className='map-cl-label' y={clRadius + badgeRadius * 0.85} fontSize={badgeRadius * 0.62}>
                            Champions League
                        </text>
                    </g>
                </Link>
            </svg>

            <p className='map-caption' aria-hidden='true'>
                {hovered
                    ? <><strong>{hovered.name}</strong> · {hovered.country}</>
                    : 'Click a country or a crest to see its table'}
            </p>

            {/* Small screens only: bigger touch targets than the countries themselves */}
            <ul className='map-chips'>
                {[...LEAGUE_ENTRIES, CL_ENTRY].map(entry => (
                    <li key={entry.league.code}>
                        <Link
                            to='/competition/$ligueCode'
                            params={{ ligueCode: entry.league.code }}
                            className={`map-chip${stateClass(entry.league.code)}`}
                            {...interactions(entry)}
                        >
                            <img src={entry.league.crest} alt='' />
                            <span>{entry.league.name}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}
