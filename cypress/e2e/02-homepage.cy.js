describe('Landing page/Home page', ()=>{
    beforeEach(() => { 
        // session opening avoids rate limit problem
        cy.session('Home page',()=>{
            //logs in the mock up user
            cy.visit('http://localhost:5173/login')
            cy.url().should('include','/login')

            cy.get('input[placeholder="Username"]').clear().type('sampleuser')
            cy.get('input[placeholder="Password"]').clear().type('samplepassword')
            cy.get('button[type="submit"]').click()
            cy.url().should('eq', 'http://localhost:5173/')
        })
        cy.visit('http://localhost:5173/');
        cy.url().should('eq','http://localhost:5173/')


    })

    it('Should load the home page', () => {
        cy.url().should('eq','http://localhost:5173/')
    })

    it('should be possible for the user to use the search engine', () =>{
        // user tries to search for interstellar by typing inter
        cy.get('input[placeholder="Search movies, series, keywords..."]').clear().type("inter")
        cy.get('button[type="submit"]').click()

        // tests what it appears
        cy.get('img[alt="Interstellar"]').should('be.visible')
        cy.get('img[alt="Inception"]').should('not.exist')
    })
    
    it('should let the user press on a movie and write a review', () =>{
        cy.get('img[alt="Interstellar"]').should('be.visible').click()
        cy.url().should('include','/title')

        cy.get('textarea').clear().type('awesome')
        cy.get('button[type="submit"]').click()

        cy.contains('p', 'awesome').should('exist')

    })

    it('should have a functional navigation bar',()=>{
        cy.get('nav a[href="/"]').click()
        cy.url().should('eq','http://localhost:5173/')

        cy.get('nav a[href="/swipe"]').click()
        cy.url().should('include','/swipe')

        cy.get('nav a[href="/profile"]').click()
        cy.url().should('include','/profile')
        
        cy.get('nav a[href="/messages"]').click()
        cy.url().should('include','/messages')
    })

    // Unhappy path users search doesnt match any movie/series on database
    it('should inform the user that there were no matches at his search',()=>{
        cy.get('input[placeholder="Search movies, series, keywords..."]').clear().type("No match The movie")
        cy.get('button[type="submit"]').click()

        // check if the no match message appears
        cy.contains('p', 'Sorry! Nothing matches').should('be.visible')
        cy.contains('p', 'Try another keyword or reset your category filter').should('be.visible')
    })

})