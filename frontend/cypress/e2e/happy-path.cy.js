

window.describe('template spec', () => {
  window.it('passes', () => {
    window.cy.visit('https://example.cypress.io')
  });

  window.it('should navigate to the home screen successfuly', () => {
    window.cy.visit('http://localhost:3000/');
    window.cy.url().should('include', 'localhost:3000');
  });
})