describe('From the map to a team', () => {
    beforeEach(() => cy.stubApi())

    it('opens a league from the map, then a team from the podium', () => {
        cy.visit('/')
        cy.contains('h1', 'Major Competitions')

        // England on the map: zoom, then the Premier League standings
        cy.get('a.map-league[href="/competition/PL"]').click()
        cy.location('pathname').should('eq', '/competition/PL')
        cy.wait('@standings')
        cy.get('nav[aria-label="Breadcrumb"]').should('contain', 'Premier League')

        // Podium: 1st place is Arsenal in the recorded table
        cy.get('ol[aria-label="Top 3"] li').should('have.length', 3)
        cy.get('.podium-step--1').should('contain', 'Arsenal').find('a').click()

        cy.location('pathname').should('eq', '/competition/PL/team/57')
        cy.wait('@teamMatches')
        cy.contains('h1', 'Arsenal FC')
        cy.get('.team-charts').should('contain', 'Season progression')
        cy.get('.match-table tbody tr').should('have.length.greaterThan', 5)
    })

    it('opens the Champions League from its crest in the Atlantic', () => {
        cy.visit('/')
        cy.get('a.map-league--cl').click()
        cy.location('pathname').should('eq', '/competition/CL')
        cy.get('table').should('exist')
        cy.get('ol[aria-label="Top 3"]').should('not.exist')
    })
})
