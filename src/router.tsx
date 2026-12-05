import { createRouter } from "@tanstack/react-router";
import {routeTree} from './routeTree.gen'
import Loader from './components/Loader/Loader'
declare module '@tanstack/react-router' {
    interface Register {
      router: typeof router
    }
  }

export const router = createRouter({
  routeTree,
  // Shown while a route loader is fetching
  defaultPendingComponent: Loader,
  // Only after 300ms, so fast responses don't flash a spinner (router default: 1000ms)
  defaultPendingMs: 300,
  // Once shown, keep it at least 500ms to avoid a flicker
  defaultPendingMinMs: 500,
})
