import { defineConfig } from 'cypress'

// End-to-end tests against the Vite dev server (npm run dev). The /api routes are never called:
// every test stubs them with the recorded answers of cypress/fixtures (no API key, no rate limit)
export default defineConfig({
  e2e: {
    // 127.0.0.1 rather than localhost: on Linux CI, localhost can resolve to IPv6 (::1) while Vite listens on IPv4
    baseUrl: 'http://127.0.0.1:5173',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
  },
})
