export const loginAsSampleUser = () => {
  cy.session(
    'sample-user',
    () => {
      cy.visit('/login');
      cy.get('input[placeholder="Username"]').clear().type('sampleuser');
      cy.get('input[placeholder="Password"]').clear().type('samplepassword');
      cy.get('button[type="submit"]').click();
      cy.location('pathname', { timeout: 15000 }).should('eq', '/');
    },
    { cacheAcrossSpecs: true }
  );
};
