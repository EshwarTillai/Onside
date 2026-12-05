// Renders the whole app (real route tree) at a given URL, with /api answered by a fake fetch
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import { vi } from 'vitest'
import { routeTree } from '../routeTree.gen'

export type ApiHandler = (url: string) => Response | Promise<Response>

export function mockApi(handler: ApiHandler) {
    const fetchMock = vi.fn((input: RequestInfo | URL) => Promise.resolve(handler(String(input))))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
}

export function renderApp(path: string) {
    const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [path] }) })
    return { router, ...render(<RouterProvider router={router} />) }
}
