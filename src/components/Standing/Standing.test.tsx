import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import premierLeague from '../../../cypress/fixtures/standings-PL.json'
import championsLeague from '../../../cypress/fixtures/standings-CL.json'
import { mockApi, renderApp } from '../../test/renderApp'

afterEach(() => vi.unstubAllGlobals())

const table = premierLeague.standings[0].table
const byCode: Record<string, unknown> = { PL: premierLeague, CL: championsLeague }

function serveStandings() {
    return mockApi(url => Response.json(byCode[new URL(url, 'http://localhost').searchParams.get('competition') ?? '']))
}

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)

describe('League standings', () => {
    it('puts the top 3 on the podium and the rest in the table', async () => {
        serveStandings()
        renderApp('/competition/PL')

        const podium = await screen.findByRole('list', { name: 'Top 3' })
        const steps = within(podium).getAllByRole('link')
        // DOM order is the real order (1st, 2nd, 3rd); CSS draws them 2nd, 1st, 3rd
        expect(steps.map(step => step.getAttribute('href'))).toEqual(
            table.slice(0, 3).map(row => `/competition/PL/team/${row.team.id}`))
        expect(bodyRows()).toHaveLength(table.length - 3)
        expect(bodyRows()[0]).toHaveTextContent(table[3].team.name)
    })

    it('filters the table on search while the podium stays', async () => {
        serveStandings()
        renderApp('/competition/PL')
        await screen.findByRole('list', { name: 'Top 3' })

        const target = table[10].team
        await userEvent.type(screen.getByRole('textbox', { name: 'Search a team' }), target.name)

        await waitFor(() => expect(bodyRows()).toHaveLength(1), { timeout: 2000 })
        expect(bodyRows()[0]).toHaveTextContent(target.name)
        expect(within(screen.getByRole('list', { name: 'Top 3' })).getAllByRole('link')).toHaveLength(3)
    })

    it('highlights a podium team that matches the search', async () => {
        serveStandings()
        renderApp('/competition/PL')
        const podium = await screen.findByRole('list', { name: 'Top 3' })

        await userEvent.type(screen.getByRole('textbox', { name: 'Search a team' }), table[0].team.name)

        await waitFor(() => expect(screen.getByText(/No other team matches/)).toBeInTheDocument(), { timeout: 2000 })
        const steps = within(podium).getAllByRole('listitem')
        expect(steps[0]).toHaveClass('is-match')
        expect(steps[1]).toHaveClass('is-dimmed')
    })

    it('sorts the table by points, from the lowest', async () => {
        serveStandings()
        renderApp('/competition/PL')
        await screen.findByRole('list', { name: 'Top 3' })

        await userEvent.click(screen.getByRole('button', { name: /Pts/ }))

        const points = bodyRows().map(r => Number(within(r).getAllByRole('cell').at(-1)?.textContent))
        expect(points).toEqual([...points].sort((a, b) => a - b))
    })

    it('shows the Champions League as a single table, without podium', async () => {
        serveStandings()
        renderApp('/competition/CL')

        await waitFor(() => expect(screen.getByRole('table')).toBeInTheDocument())
        expect(screen.queryByRole('list', { name: 'Top 3' })).not.toBeInTheDocument()
        expect(bodyRows()).toHaveLength(championsLeague.standings[0].table.length)
    })
})

describe('Error screen', () => {
    it('explains the rate limit, then recovers on "Try again"', async () => {
        let limited = true
        mockApi(() => limited ? new Response('{}', { status: 429 }) : Response.json(premierLeague))
        renderApp('/competition/PL')

        expect(await screen.findByRole('heading', { name: 'Too many requests' })).toBeInTheDocument()
        expect(screen.getByRole('alert')).toHaveTextContent(/10 requests per minute/)

        limited = false
        await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(await screen.findByRole('list', { name: 'Top 3' })).toBeInTheDocument()
    })

    it('shows a generic message for other errors', async () => {
        mockApi(() => new Response('{}', { status: 500 }))
        renderApp('/competition/PL')
        expect(await screen.findByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument()
    })
})
