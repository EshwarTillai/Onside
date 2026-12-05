import './Footer.css'

export default function Footer() {
    return (
        <footer className="footer">
            <p>
                Onside is a personal project built for my portfolio,{' '}
                <a href="https://eshwar-dev.fr" target="_blank" rel="noopener noreferrer">eshwar-dev.fr</a>.
            </p>
            <p>
                Data from{' '}
                <a href="https://www.football-data.org" target="_blank" rel="noopener noreferrer">football-data.org</a>
                {' '}(free plan, limited to 10 requests per minute).
            </p>
        </footer>
    )
}
