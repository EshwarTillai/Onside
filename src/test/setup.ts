// Runs before every Vitest test file
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Unmount what a test rendered, so the next one starts from an empty document
afterEach(() => cleanup())

// jsdom has no matchMedia: answer "no match" (large screen, no reduced motion) unless a test overrides it.
// Skipped in the API tests, which run in Node (no window)
if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
    })
}

// jsdom doesn't implement scrolling (the router restores the scroll, the carousel scrolls its track)
if (typeof window !== 'undefined') {
    window.scrollTo = () => {}
    Element.prototype.scrollTo = () => {}
}
