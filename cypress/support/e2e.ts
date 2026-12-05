// Loaded before every end-to-end test file

declare global {
    namespace Cypress {
        interface Chainable {
            /** Answers /api/standings and /api/team-matches with the recorded fixtures */
            stubApi(): Chainable<void>
        }
    }
}

Cypress.Commands.add('stubApi', () => {
    cy.intercept({ method: 'GET', pathname: '/api/standings' }, req => {
        req.reply({ fixture: `standings-${req.query.competition}.json` })
    }).as('standings')
    cy.intercept({ method: 'GET', pathname: '/api/team-matches' }, req => {
        req.reply({ fixture: `team-${req.query.id}-${req.query.competition}.json` })
    }).as('teamMatches')
})

export {}
