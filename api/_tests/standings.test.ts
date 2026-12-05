// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../standings.js'

const fetchMock = vi.fn<typeof fetch>()
vi.stubGlobal('fetch', fetchMock)
afterEach(() => fetchMock.mockReset())

const request = (query: string) => new Request(`http://localhost/api/standings${query}`)

describe('GET /api/standings', () => {
    it('refuses an unsupported competition without calling football-data.org', async () => {
        const response = await GET(request('?competition=XYZ'))
        expect(response.status).toBe(404)
        expect(await response.json()).toEqual({ error: 'The given championship does not exist' })
        expect(fetchMock).not.toHaveBeenCalled()
    })

    it('forwards the standings with the API key and a CDN cache header', async () => {
        vi.stubEnv('FOOTBALL_DATA_API_KEY', 'test-key')
        fetchMock.mockResolvedValue(Response.json({ standings: [] }))

        const response = await GET(request('?competition=PL'))

        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({ standings: [] })
        expect(response.headers.get('Cache-Control')).toBe('public, s-maxage=60, stale-while-revalidate=300')
        const [url, init] = fetchMock.mock.calls[0]
        expect(url).toBe('https://api.football-data.org/v4/competitions/PL/standings')
        expect(init?.headers).toEqual({ 'X-Auth-Token': 'test-key' })
        vi.unstubAllEnvs()
    })

    it('passes a rate limit (429) through, without caching it', async () => {
        fetchMock.mockResolvedValue(new Response('', { status: 429 }))
        const response = await GET(request('?competition=PL'))
        expect(response.status).toBe(429)
        expect(response.headers.get('Cache-Control')).toBeNull()
    })

    it('answers 500 when football-data.org cannot be reached', async () => {
        fetchMock.mockRejectedValue(new TypeError('fetch failed'))
        const response = await GET(request('?competition=PL'))
        expect(response.status).toBe(500)
        expect(response.headers.get('Cache-Control')).toBeNull()
    })
})
