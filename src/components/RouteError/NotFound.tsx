import { Link } from "@tanstack/react-router"
import './RouteError.css'

// Unknown URL, unsupported competition code or invalid team id
export default function NotFound() {
    return (
        <div className="load-error" role="alert">
            <h2>Page not found</h2>
            <p>This page doesn't exist. The competitions are on the map of the home page.</p>
            <Link to="/" className="retry-button">Back to the map</Link>
        </div>
    )
}
