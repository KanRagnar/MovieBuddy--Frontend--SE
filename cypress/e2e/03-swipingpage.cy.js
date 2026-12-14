import { loginAsSampleUser } from './authSession.js';

describe('Swiping page', ()=>{
    beforeEach(() => {
        loginAsSampleUser()
        cy.visit('http://localhost:5173/swipe')
        cy.location('pathname').should('eq', '/swipe')
    });

    it('should be at swipe page', ()=>{
        cy.url().should('include','swipe')
    })

    it('should load a profile', () =>{
        // a profile is shown to user
        cy.get('img').first().should('be.visible')
        cy.get('h3').first().should('be.visible')

    })

    it('should load the next card after pressing like', ()=>{
        // saves the name of the shown profile
        cy.get('h3').first().should('be.visible').invoke('text').then((firstName) =>{
            // pressing like and testing if the name has changed
            cy.get('button[aria-label="Like profile"]').click()
            cy.get('h3').first().should('be.visible')
            .and(($el) => {
          expect($el.text().trim()).not.to.eq(firstName.trim());
        })
        })
    })

    

    it('should load the next card after pressing dislike', ()=>{
        // saves the name of the shown profile
        cy.get('h3').first().should('be.visible').invoke('text').then((firstName) =>{
            // pressing like and testing if the name has changed
            cy.get('button[aria-label="Skip profile"]').click()
            cy.get('h3').first().should('be.visible')
            .and(($el) => {
          expect($el.text().trim()).not.to.eq(firstName.trim());
        })
        })
    })
})
    