import { useRef, useState, type KeyboardEvent } from "react"
import { FaChevronLeft, FaChevronRight } from "react-icons/fa"
import type { Match } from "../../types/utils"
import MatchRow from "./MatchRow"

const PER_SLIDE = 3

// Upcoming fixtures, 3 per slide. Built on native horizontal scrolling with scroll-snap:
// swipe and trackpad work out of the box, the buttons and dots only scroll the track
export default function FixturesCarousel({ fixtures, teamId, labelledBy }: { fixtures: Match[], teamId: number, labelledBy: string }) {
    const trackRef = useRef<HTMLDivElement>(null)
    const [current, setCurrent] = useState(0)

    const slides: Match[][] = []
    for (let i = 0; i < fixtures.length; i += PER_SLIDE) slides.push(fixtures.slice(i, i + PER_SLIDE))

    function goTo(index: number) {
        const track = trackRef.current
        if (!track) return
        const target = Math.max(0, Math.min(slides.length - 1, index))
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        track.scrollTo({ left: target * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
    }

    // The scroll position is the source of truth (it also moves on swipe)
    function handleScroll() {
        const track = trackRef.current
        if (!track || track.clientWidth === 0) return
        setCurrent(Math.round(track.scrollLeft / track.clientWidth))
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'ArrowRight') { event.preventDefault(); goTo(current + 1) }
        if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(current - 1) }
    }

    return (
        <div className="carousel" role="region" aria-roledescription="carousel" aria-labelledby={labelledBy}>
            <div
                className="carousel-track"
                ref={trackRef}
                onScroll={handleScroll}
                onKeyDown={handleKeyDown}
                tabIndex={0}
                aria-label="Fixtures, use the left and right arrow keys to change slide"
            >
                {slides.map((slide, index) => (
                    <ul
                        key={slide[0].id}
                        className="carousel-slide match-list"
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${index + 1} of ${slides.length}`}
                        // Off-screen slides stay out of the tab order and of screen readers' reach
                        inert={index !== current}
                    >
                        {slide.map(match => <MatchRow key={match.id} match={match} teamId={teamId} />)}
                    </ul>
                ))}
            </div>

            {slides.length > 1 && (
                <div className="carousel-controls">
                    <button type="button" className="carousel-arrow" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="Previous fixtures">
                        <FaChevronLeft aria-hidden="true" />
                    </button>
                    <div className="carousel-dots">
                        {slides.map((slide, index) => (
                            <button
                                key={slide[0].id}
                                type="button"
                                className="carousel-dot"
                                onClick={() => goTo(index)}
                                aria-label={`Slide ${index + 1}`}
                                aria-current={index === current ? 'true' : undefined}
                            />
                        ))}
                    </div>
                    <button type="button" className="carousel-arrow" onClick={() => goTo(current + 1)} disabled={current === slides.length - 1} aria-label="Next fixtures">
                        <FaChevronRight aria-hidden="true" />
                    </button>
                </div>
            )}
            <div aria-live="polite" className="visually-hidden">{`Slide ${current + 1} of ${slides.length}`}</div>
        </div>
    )
}
