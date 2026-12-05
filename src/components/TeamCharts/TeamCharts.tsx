import { useState } from "react"
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts"
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent"
import type { Match } from "../../types/utils"
import { getCumulativeStats, RESULT_LABEL, type CumulativeStat } from "../../utils/matches"
import './TeamCharts.css'

type Metric = 'points' | 'goals'

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' })

// Colors come from CSS variables so the chart follows the light/dark theme
const COLORS = {
    points: 'var(--pitch)',
    goalsFor: 'var(--pitch)',
    goalsAgainst: 'var(--chart-conceded)',
    axis: 'var(--text-dim)',
    grid: 'var(--border)',
}

function ChartTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
    if (!active || !payload?.length) return null
    const stat = payload[0].payload as CumulativeStat
    return (
        <div className="chart-tooltip">
            <p className="chart-tooltip-title">
                {stat.matchday !== null && `Matchday ${stat.matchday} · `}{dateFormat.format(new Date(stat.date))}
            </p>
            <p className="chart-tooltip-match">
                {stat.isHome ? 'vs' : '@'} {stat.opponent} · {stat.goalsFor}–{stat.goalsAgainst} ({RESULT_LABEL[stat.result]})
            </p>
            <ul>
                {payload.map(entry => (
                    <li key={String(entry.dataKey)}>
                        <svg aria-hidden="true" width="14" height="4">
                            <line x1="0" y1="2" x2="14" y2="2" stroke={entry.color} strokeWidth="2"
                                strokeDasharray={entry.dataKey === 'totalGoalsAgainst' ? '4 2' : undefined} />
                        </svg>
                        <strong>{entry.value}</strong> {entry.name}
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function TeamCharts({ teamId, teamName, history, seasonLength }: {
    teamId: number,
    teamName: string,
    history: Match[],
    seasonLength: number,
}) {
    const [metric, setMetric] = useState<Metric>('points')
    const stats = getCumulativeStats(history, teamId)
    const last = stats.at(-1)
    const lastGame = Math.max(seasonLength, last?.game ?? 0)
    // Ticks every 5 matches (1, 5, 10, …) plus the last one, easier to read than Recharts' automatic ones
    const xTicks = [1, ...Array.from({ length: Math.floor(lastGame / 5) }, (_, i) => (i + 1) * 5)]
    if (xTicks.at(-1) !== lastGame) xTicks.push(lastGame)

    const caption = !last ? '' : metric === 'points'
        ? `${teamName}: ${last.points} points after ${last.game} matches.`
        : `${teamName}: ${last.totalGoalsFor} goals scored and ${last.totalGoalsAgainst} conceded after ${last.game} matches.`

    return (
        <section aria-labelledby="charts-title" className="team-charts">
            <div className="team-charts-header">
                <h2 id="charts-title">Season progression</h2>
                <div className="metric-toggle" role="group" aria-label="Chart metric">
                    <button type="button" aria-pressed={metric === 'points'} onClick={() => setMetric('points')}>Points</button>
                    <button type="button" aria-pressed={metric === 'goals'} onClick={() => setMetric('goals')}>Goals</button>
                </div>
            </div>

            {!last ? (
                <p className="empty-state">No matches played yet this season.</p>
            ) : (
                <figure className="team-chart">
                    <figcaption>{caption} Match by match details are in the results table below.</figcaption>
                    <div className="team-chart-plot">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats} margin={{ top: 8, right: 16, bottom: 8, left: 0 }} accessibilityLayer>
                                <CartesianGrid vertical={false} stroke={COLORS.grid} strokeOpacity={0.5} />
                                <XAxis
                                    dataKey="game"
                                    type="number"
                                    domain={[1, lastGame]}
                                    ticks={xTicks}
                                    interval={0}
                                    tick={{ fill: COLORS.axis, fontSize: 12 }}
                                    stroke={COLORS.grid}
                                    label={{ value: 'Matches played', position: 'insideBottom', offset: -4, fill: COLORS.axis, fontSize: 12 }}
                                    height={40}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: COLORS.axis, fontSize: 12 }}
                                    stroke={COLORS.grid}
                                    width={36}
                                />
                                <Tooltip
                                    content={ChartTooltip}
                                    cursor={{ stroke: COLORS.axis, strokeWidth: 1 }}
                                />
                                {metric === 'points' ? (
                                    <Line
                                        dataKey="points"
                                        name="points"
                                        type="linear"
                                        stroke={COLORS.points}
                                        strokeWidth={2}
                                        dot={{ r: 4, fill: COLORS.points, strokeWidth: 0 }}
                                        activeDot={{ r: 6 }}
                                        isAnimationActive={false}
                                    />
                                ) : [
                                    <Line
                                        key="for"
                                        dataKey="totalGoalsFor"
                                        name="goals scored"
                                        type="linear"
                                        stroke={COLORS.goalsFor}
                                        strokeWidth={2}
                                        dot={{ r: 4, fill: COLORS.goalsFor, strokeWidth: 0 }}
                                        activeDot={{ r: 6 }}
                                        isAnimationActive={false}
                                    />,
                                    <Line
                                        key="against"
                                        dataKey="totalGoalsAgainst"
                                        name="goals conceded"
                                        type="linear"
                                        stroke={COLORS.goalsAgainst}
                                        strokeWidth={2}
                                        strokeDasharray="6 4"
                                        dot={{ r: 4, fill: COLORS.goalsAgainst, strokeWidth: 0 }}
                                        activeDot={{ r: 6 }}
                                        isAnimationActive={false}
                                    />,
                                ]}
                                {metric === 'goals' && (
                                    <Legend verticalAlign="top" align="left" height={28} iconType="plainline" itemSorter={item => (item.dataKey === 'totalGoalsFor' ? 0 : 1)} wrapperStyle={{ fontSize: 13, color: 'var(--text)' }} />
                                )}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </figure>
            )}
        </section>
    )
}
