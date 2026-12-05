describe('Team page', () => {
    beforeEach(() => {
        cy.stubApi()
        cy.visit('/competition/PL/team/57')
        cy.wait('@teamMatches')
    })

    it('moves through the upcoming fixtures carousel', () => {
        cy.get('.carousel-slide').first().find('li').should('have.length', 3)
        cy.get('button[aria-label="Previous fixtures"]').should('be.disabled')

        cy.get('button[aria-label="Next fixtures"]').click()
        cy.get('button[aria-label="Slide 2"]').should('have.attr', 'aria-current', 'true')
        cy.get('button[aria-label="Previous fixtures"]').should('not.be.disabled')

        // Last slide through its dot: "next" is disabled there
        cy.get('.carousel-dot').last().click()
        cy.get('button[aria-label="Next fixtures"]').should('be.disabled')
    })

    it('switches between the league and the Champions League', () => {
        cy.contains('a', 'View Champions League data').click()
        cy.location('pathname').should('eq', '/competition/CL/team/57')
        cy.get('nav[aria-label="Breadcrumb"]').should('contain', 'Champions League')

        cy.contains('a', 'View Premier League data').click()
        cy.location('pathname').should('eq', '/competition/PL/team/57')
    })
})
