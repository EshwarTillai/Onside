import { useRouter, type ErrorComponentProps } from "@tanstack/react-router"
import { FaRedo } from "react-icons/fa"
import { ApiError, RATE_LIMIT_STATUS } from "../../utils/apiError"
import './StandingError.css'

// Error screen of the standings and team pages
export default function StandingError({ error }: ErrorComponentProps) {
    const router = useRouter()
    const rateLimited = error instanceof ApiError && error.status === RATE_LIMIT_STATUS

    return (
        <div className="load-error" role="alert">
            <h2>{rateLimited ? 'Too many requests' : 'Something went wrong'}</h2>
            <p>
                {rateLimited
                    ? 'The free football-data.org plan allows 10 requests per minute. Please wait a moment and try again.'
                    : 'The data could not be loaded. Please try again in a moment.'}
            </p>
            <button type="button" className="retry-button" onClick={() => router.invalidate()}>
                <FaRedo aria-hidden="true" />
                Try again
            </button>
        </div>
    )
}
