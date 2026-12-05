import { Outlet, createRootRoute } from '@tanstack/react-router'
import { ThemeProvider } from '../context/ThemeProvider'
import Navbar from '../components/Navbar/Navbar'
import Breadcrumb from '../components/Breadcrumb/Breadcrumb'
import Footer from '../components/Footer/Footer'
import NotFound from '../components/RouteError/NotFound'
export const Route = createRootRoute({
  component: RootComponent,
  // Unknown URLs and notFound() thrown by a route (unsupported competition, invalid team id)
  notFoundComponent: NotFound,
})

function RootComponent() {
  return (
    <ThemeProvider >
        <Navbar/>
        <Breadcrumb/>
        <div className='main'>
          <Outlet />
        </div>
        <Footer/>
    </ThemeProvider>
  )
}
