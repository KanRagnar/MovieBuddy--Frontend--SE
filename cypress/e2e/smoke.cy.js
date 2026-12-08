describe('Frontend smoke test', () => {
  it('opens the login page', () => {
    cy.visit('/login');

    cy.contains('MOVIE BUDDY').should('be.visible');
    cy.get('input[type="text"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
  });
});