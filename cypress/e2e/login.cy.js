describe('login page', ()=>{
    beforeEach(() => { 
        cy.visit('http://localhost:5173/login');
    })

    it('Should load the login page', () => {
        cy.url().should('include','/login')
    })

    it('Should login an existant user and move him to home page', ()=>{
        cy.get('input[placeholder="Username"]').clear().type('sampleuser')
        cy.get('input[placeholder="Password"]').clear().type('samplepassword')
        cy.get('button[type="submit"]').click()
        cy.url().should('eq', 'http://localhost:5173/')

    })

    it('Should pop the error when the user provides wrong username or password', ()=>{
        cy.get('input[placeholder="Username"]').clear().type('WrongUsername')
        cy.get('input[placeholder="Password"]').clear().type('WrongPassword')
        cy.get('button[type="submit"]').click()
        // Ελέγχουμε ότι πετάγεται μήνυμα σφάλματος και είναι ορατό
        cy.get('form div')
            .should('be.visible')
            .and('not.be.empty')
            .and('contain', 'Invalid'); // ή όποιο μήνυμα γυρνάει το backend σου, π.χ. 'error' / 'credentials'

        // Επιβεβαιώνουμε ότι έμεινε στη σελίδα login
        cy.url().should('include', '/login');
    })
    
    it('Should let user move to the Sign up page', () =>{
        cy.get('button[type="button"]').click()
        cy.get('input[placeholder="Username"]').clear().type("John")
        cy.get('input[placeholder="e.g. Maria K."]').clear().type("Snow")
        cy.get('input[type="number"]').clear().type("24")
        cy.get('input[placeholder="Password"]').clear().type("johnsnow")

        cy.get('button[type="submit"]').click()
        
        cy.url().should('eq', 'http://localhost:5173/')
    })
})