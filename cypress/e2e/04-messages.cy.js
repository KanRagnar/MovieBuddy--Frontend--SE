import { loginAsSampleUser } from './authSession.js';

describe('messages',()=>{
    beforeEach(()=>{
        loginAsSampleUser()
        cy.visit('http://localhost:5173/messages')
        
    })

    it('should be on the messaging page',()=>{
        cy.url().should('include','/messages')
    })

    it('should appear the header "My messages" ', ()=>{
        cy.contains('h2', 'My Messages').should('be.visible')
    })
    
    it('Should let the user press on a matched profile and appear their messages',()=>{
        cy.get('div[style*="cursor: pointer"').first().click()
        cy.get('p').first().should('be.visible')
    })

    it('Should let the user send a message and then appear that message at the chat', ()=>{
        cy.get('div[style*="cursor: pointer"').first().click()
        cy.get('input[placeholder="Send a message..."]').clear().type('how you doin')
        cy.get('button[class="btn-primary"]').click()
        cy.contains('p','how you doin').should('be.visible')
    })
})