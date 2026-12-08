describe('Authentication', () => {
  it('shows an error for invalid login credentials', () => {
    cy.visit('/login');

    cy.get('input[type="text"]').clear().type('unknown-user');
    cy.get('input[type="password"]').clear().type('incorrect-pass-123');
    cy.contains('button', 'Log In').click();

    cy.contains('Invalid username or password').should('be.visible');
    cy.location('pathname').should('eq', '/login');
  });
});