// Shared response helper for the API routes.
// The leading underscore keeps Vercel from exposing this file as an API route.

// Successful responses are cached by Vercel's CDN for 60 s, then served stale for up to 5 min
// while it refreshes them in the background: every visitor shares the same football-data.org
// request, which keeps the app under the free plan's 10 requests per minute.
const CACHE_CONTROL = "public, s-maxage=60, stale-while-revalidate=300"

export function json(body: unknown, init: { status?: number, cache?: boolean } = {}): Response {
    const headers: Record<string, string> = { "Content-Type": "application/json" }
    // Errors are never cached: a 429 or a 500 must not stick for every visitor
    if (init.cache) headers["Cache-Control"] = CACHE_CONTROL
    return new Response(JSON.stringify(body), { status: init.status ?? 200, headers })
}
