import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import premierLeague from '../../../cypress/fixtures/standings-PL.json'
import { mockApi, renderApp } from '../../test/renderApp'

afterEach(() => vi.unstubAllGlobals())

describe('Not found page', () => {
    it.each([
        ['an unknown URL', '/nowhere'],
        ['an unsupported competition', '/competition/XYZ'],
    ])('shows for %s, without calling the API', async (_, path) => {
        const fetchMock = mockApi(() => Response.json({}))
        renderApp(path)

        expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Back to the map' })).toHaveAttribute('href', '/')
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('shows for a team id that is not a number, without loading the team', async () => {
        const fetchMock = mockApi(url => Response.json(url.includes('/api/standings') ? premierLeague : {}))
        renderApp('/competition/PL/team/abc')

        expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
        expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/team-matches'))).toBe(false)
    })
})
