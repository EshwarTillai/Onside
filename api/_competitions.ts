// Competitions the proxy accepts (all included in football-data.org's free tier).
// The leading underscore keeps Vercel from exposing this file as an API route.
export const SUPPORTED_COMPETITIONS = ["PL", "SA", "PD", "BL1", "FL1", "CL"]

export function isSupportedCompetition(code: string | null): code is string {
    return code !== null && SUPPORTED_COMPETITIONS.includes(code)
}
