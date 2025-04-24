/* eslint-disable no-undef */
describe("template spec", () => {
  const happyEmail = `email_${Date.now()}@test.com`;
  const happyPass = "123456789";
  const happyName = "tester";
  const baseUrl = "http://localhost:3000";
  const happyGame = `game${Date.now()}`;

  it("happy path", () => {
    // - 1. Registers successfully
    // to root url screen
    cy.visit(baseUrl);
    cy.url().should("include", baseUrl);
    // to register screen
    cy.get('[name="register-link"]').click();
    cy.url().should("include", `${baseUrl}/register`);
    // register
    cy.get('[name="register-name"]').type(happyName);
    cy.get('[name="register-email"]').type(happyEmail);
    cy.get('[name="register-password"]').type(happyPass);
    cy.get('[name="register-confirm-password"]').type(happyPass);
    cy.get('[name="register-submit-button"]').click();

    // - 2. Creates a new game successfully
    cy.get('[name="create-game-button"]').click();
    cy.get('[name="game-name-input"]').type(happyGame);
    cy.get('[name="modal-submit-button"]').click();

    
  });
});
