import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { match, team } from '../../test/factories'
import FixturesCarousel from './FixturesCarousel'

const ARSENAL = team(57, 'Arsenal')
const fixtures = Array.from({ length: 7 }, (_, i) =>
    match({ home: i % 2 ? team(100 + i) : ARSENAL, away: i % 2 ? ARSENAL : team(100 + i), status: 'TIMED', utcDate: `2026-12-${10 + i}T15:00:00Z` }))

function renderCarousel() {
    render(<><h2 id="title">Upcoming fixtures</h2><FixturesCarousel fixtures={fixtures} teamId={ARSENAL.id} labelledBy="title" /></>)
}

describe('FixturesCarousel', () => {
    it('groups the fixtures 3 per slide', () => {
        renderCarousel()
        const slides = screen.getAllByRole('group', { hidden: true })
        expect(slides.map(slide => slide.getAttribute('aria-label'))).toEqual(['1 of 3', '2 of 3', '3 of 3'])
        expect(within(slides[0]).getAllByRole('listitem', { hidden: true })).toHaveLength(3)
        expect(within(slides[2]).getAllByRole('listitem', { hidden: true })).toHaveLength(1)
    })

    it('shows home team, date and away team on each row, the page team highlighted', () => {
        renderCarousel()
        const [first] = within(screen.getAllByRole('group', { hidden: true })[0]).getAllByRole('listitem', { hidden: true })
        expect(first).toHaveTextContent(/Arsenal.*Thu 10 Dec.*Team 100/)
        expect(first.querySelector('.is-page-team')).toHaveTextContent('Arsenal')
    })

    it('starts on the first slide: previous disabled, next scrolls one slide', async () => {
        const scrollTo = vi.spyOn(Element.prototype, 'scrollTo')
        vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400)
        renderCarousel()

        expect(screen.getByRole('button', { name: 'Previous fixtures' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Slide 1' })).toHaveAttribute('aria-current', 'true')

        await userEvent.click(screen.getByRole('button', { name: 'Next fixtures' }))
        expect(scrollTo).toHaveBeenCalledWith({ left: 400, behavior: 'smooth' })
        vi.restoreAllMocks()
    })
})
