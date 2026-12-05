// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../team-matches.js'

const fetchMock = vi.fn<typeof fetch>()
vi.stubGlobal('fetch', fetchMock)
afterEach(() => fetchMock.mockReset())

type Body = { history: { id: number }[], fixtures: { id: number }[], competitions: string[] }

const request = (query: string) => new Request(`http://localhost/api/team-matches${query}`)

// Arsenal's season as football-data.org returns it: league, Champions League and an unsupported cup
const matches = [
    { id: 1, status: 'FINISHED', competition: { code: 'PL' } },
    { id: 2, status: 'TIMED', competition: { code: 'PL' } },
    { id: 3, status: 'FINISHED', competition: { code: 'CL' } },
    { id: 4, status: 'SCHEDULED', competition: { code: 'FAC' } },
]

describe('GET /api/team-matches', () => {
    it('needs a team id', async () => {
        const response = await GET(request('?competition=PL'))
        expect(response.status).toBe(400)
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('refuses an unsupported competition', async () => {
        const response = await GET(request('?id=57&competition=XYZ'))
        expect(response.status).toBe(404)
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('keeps the requested competition, split into played and upcoming matches', async () => {
        fetchMock.mockResolvedValue(Response.json({ matches }))

        const response = await GET(request('?id=57&competition=PL'))
        const body = await response.json() as Body

        // One unfiltered request: the competition filter is applied here
        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect(fetchMock.mock.calls[0][0]).toBe('https://api.football-data.org/v4/teams/57/matches')
        expect(body.history.map(m => m.id)).toEqual([1])
        expect(body.fixtures.map(m => m.id)).toEqual([2])
        expect(response.headers.get('Cache-Control')).toContain('s-maxage=60')
    })

    it('lists the supported competitions the team plays', async () => {
        fetchMock.mockResolvedValue(Response.json({ matches }))
        const body = await (await GET(request('?id=57&competition=CL'))).json() as Body
        expect(body.competitions).toEqual(['PL', 'CL'])
        expect(body.history.map(m => m.id)).toEqual([3])
    })

    it('passes a rate limit (429) through, without caching it', async () => {
        fetchMock.mockResolvedValue(new Response('', { status: 429 }))
        const response = await GET(request('?id=57&competition=PL'))
        expect(response.status).toBe(429)
        expect(response.headers.get('Cache-Control')).toBeNull()
    })
})
