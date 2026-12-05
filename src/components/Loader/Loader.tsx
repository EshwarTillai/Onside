import './Loader.css'

// Simple placeholder spinner, used as the router's defaultPendingComponent (a more stylish version is planned)
export default function Loader() {
    return (
        <div className="loader" role="status">
            <div className="loader-spinner" aria-hidden="true" />
            <p className="loader-text">Loading…</p>
        </div>
    )
}
