import { createFileRoute, notFound } from '@tanstack/react-router'
import TeamView from '../components/TeamView/TeamView'
import RouteError from '../components/RouteError/RouteError'
import { ApiError } from '../utils/apiError'
import type { Team, TeamMatchesResponse } from '../types/utils'

export const Route = createFileRoute('/competition/$ligueCode/team/$teamId')({
  component: RouteComponent,
  // A team id is a number: anything else is the 404 page, without calling the API
  beforeLoad: ({ params }) => {
    if (!/^\d+$/.test(params.teamId)) throw notFound()
  },
  loader: async (args) => {
    const { teamId, ligueCode } = args.params
    const response = await fetch(`/api/team-matches?id=${teamId}&competition=${ligueCode}`)
    if (!response.ok) {
      throw new ApiError(response.status)
    }
    const result: TeamMatchesResponse = await response.json()
    // The matches endpoint has no team object of its own: take it from any match the team plays
    const id = Number(teamId)
    const anyMatch = result.history[0] ?? result.fixtures[0]
    const team: Team | null = anyMatch
      ? (anyMatch.homeTeam.id === id ? anyMatch.homeTeam : anyMatch.awayTeam)
      : null
    return {
      crumb: team?.name ?? teamId,
      team,
      matches: result,
    }
  },
  errorComponent: RouteError,
})

function RouteComponent() {
  const { team, matches } = Route.useLoaderData()
  const { teamId, ligueCode } = Route.useParams()
  // Keyed so that switching league <-> Champions League starts the page fresh (carousel back to slide 1, entrance replayed)
  return <TeamView key={`${ligueCode}-${teamId}`} teamId={Number(teamId)} team={team} matches={matches} competitionCode={ligueCode} />
}
