describe('Standings', () => {
    beforeEach(() => {
        cy.stubApi()
        cy.visit('/competition/PL')
        cy.wait('@standings')
    })

    it('searches a team: the table filters, the podium stays', () => {
        cy.get('input[aria-label="Search a team"]').type('Everton')
        cy.get('table tbody tr').should('have.length', 1).and('contain', 'Everton')
        cy.get('ol[aria-label="Top 3"] li').should('have.length', 3)

        cy.get('input[aria-label="Search a team"]').clear().type('zzz')
        cy.contains('No team matches "zzz".')
        cy.contains('button', 'Clear search').click()
        cy.get('table tbody tr').should('have.length', 17)
    })

    it('highlights a podium team that matches the search', () => {
        cy.get('input[aria-label="Search a team"]').type('Arsenal')
        cy.get('.podium-step--1').should('have.class', 'is-match')
        cy.get('.podium-step--2').should('have.class', 'is-dimmed')
        cy.contains('No other team matches "Arsenal".')
    })

    it('sorts by points, lowest first', () => {
        cy.contains('th button', 'Pts').click()
        cy.get('table tbody tr td:last-child').then(cells => {
            const points = [...cells].map(cell => Number(cell.textContent))
            expect(points).to.deep.equal([...points].sort((a, b) => a - b))
        })
    })
})
