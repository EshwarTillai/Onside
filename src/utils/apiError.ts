// Error thrown by the route loaders when our /api proxy answers with an error status,
// so the error screen can tell a rate limit (429) from any other failure
export class ApiError extends Error {
    status: number

    constructor(status: number) {
        super(`Request failed with status ${status}`)
        this.name = 'ApiError'
        this.status = status
    }
}

// football-data.org free plan: 10 requests per minute
export const RATE_LIMIT_STATUS = 429
