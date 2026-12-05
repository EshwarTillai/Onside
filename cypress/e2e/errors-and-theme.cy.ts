describe('Rate limit error', () => {
    it('explains the limit, then loads the page on "Try again"', () => {
        // First call rate limited, the next ones answered normally
        let calls = 0
        cy.intercept({ method: 'GET', pathname: '/api/standings' }, req => {
            calls += 1
            if (calls === 1) req.reply({ statusCode: 429, body: {} })
            else req.reply({ fixture: 'standings-PL.json' })
        })

        cy.visit('/competition/PL')
        cy.get('[role="alert"]').should('contain', 'Too many requests').and('contain', '10 requests per minute')

        cy.contains('button', 'Try again').click()
        cy.get('ol[aria-label="Top 3"]').should('exist')
    })
})

describe('Not found page', () => {
    it('leads back to the map from an unknown competition', () => {
        cy.visit('/competition/XYZ')
        cy.contains('h2', 'Page not found')
        cy.contains('a', 'Back to the map').click()
        cy.location('pathname').should('eq', '/')
        cy.contains('h1', 'Major Competitions')
    })
})

describe('Theme', () => {
    it('remembers the chosen theme after a reload', () => {
        cy.visit('/', { onBeforeLoad: win => win.localStorage.setItem('onside-theme', 'dark') })
        cy.get('html').should('have.attr', 'data-theme', 'dark')

        cy.get('.theme-toggle').click()
        cy.get('html').should('have.attr', 'data-theme', 'light')

        cy.reload()
        cy.get('html').should('have.attr', 'data-theme', 'light')
    })
})
