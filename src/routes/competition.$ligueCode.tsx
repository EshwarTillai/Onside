import { createFileRoute, notFound } from '@tanstack/react-router'
import { Outlet } from '@tanstack/react-router'
import type {StandingsResponse } from '../types/utils'
import RouteError from '../components/RouteError/RouteError'
import { ApiError } from '../utils/apiError'
import { isCompetitionCode } from '../utils/leagues'
export const Route = createFileRoute('/competition/$ligueCode')({
  component: RouteComponent,
    // Unknown competition code: the 404 page, without calling the API
    beforeLoad: ({ params }) => {
      if (!isCompetitionCode(params.ligueCode)) throw notFound()
    },
    loader: async (args)=>{
      
      const response = await fetch('/api/standings?competition=' + args.params.ligueCode)
       if(response.ok) {
          const result:StandingsResponse = await response.json()
        return {
          crumb:result.competition.name,
          standingData: result
        }
       }else{
        throw new ApiError(response.status)
       }
    },
    errorComponent:RouteError

})

function RouteComponent() {
   return <Outlet/>
} 
