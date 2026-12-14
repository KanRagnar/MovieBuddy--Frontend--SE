import { loginAsSampleUser } from './authSession.js';

describe('My Profile Page',()=>{
    beforeEach(()=>{
        loginAsSampleUser()
        
        cy.visit('http://localhost:5173/profile')

    })

    it('Should be at the profile page',()=>{
        cy.url().should('eq','http://localhost:5173/profile')
    })

    it('Should appear his name and info',()=>{

    })

    it('Should let the user edit his name and save it',() =>{
        cy.get('button[class="btn-secondary"]').click()
        cy.get('input').first().clear().type('My name is Jeff')
        cy.get('button[class="btn-primary"]').click()

        cy.contains('h2','My name is Jeff').should('be.visible')
    })

    it('Should let the user cancel his editing and keeping previous values', () => {
        cy.get('button.btn-secondary').first().click();
        cy.get('input').first().clear().type('Dont change');

        cy.get('button.btn-secondary').first().click();

        cy.get('h2[style*="font-size: 1.3rem"]')
            .first()
            .should('not.contain.text', 'Dont change');
        });

    it('Should not allow the user to leave empty his age', () => {
        cy.get('button[class="btn-secondary"]').click();

        cy.get('input[type="number"]')
            .clear()
            .should('have.value', '');

        cy.contains('button', 'Save Changes').click();

        cy.get('[role="alert"]')
            .should('be.visible')
            .and('contain', 'Age must be between 18 and 120.');
    });

})