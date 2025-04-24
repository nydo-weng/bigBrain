/* eslint-disable no-undef */
describe("template spec", () => {
  const unHappyEmail = `Bademail_${Date.now()}`;
  const happyEmail = `email_${Date.now()}@test.com`;

  const unHappyPass = "123";
  const diffHappyPass = "123456788";
  const happyPass = "123456789";

  const happyName = "tester";

  const baseUrl = "http://localhost:3000";

  const happyGame = `game${Date.now()}`;

  const changeGame = `changeGame${Date.now()}`;

  const thumbnail =
    "https://www.shutterstock.com/image-photo/unhappy-employee-demotivated-working-place-260nw-313495841.jpg";

  it("happy path", () => {
    // - 1. Registers fail with empty name
    // to root url screen
    cy.visit(baseUrl);
    cy.url().should("include", baseUrl);
    // to register screen
    cy.get('[name="register-link"]').click();
    cy.url().should("include", `${baseUrl}/register`);
    // register
    cy.get('[name="register-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 2. Registers fail with empty email
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="register-name"]').type(happyName);
    cy.get('[name="register-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 3. Registers fail with bad email
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="register-email"]').type(unHappyEmail);
    cy.get('[name="register-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 4. Registers fail with empty pass
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="register-email"]').clear().type(happyEmail);
    cy.get('[name="register-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 5. Registers fail with bad pass
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="register-password"]').type(unHappyPass);
    cy.get('[name="register-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 6. Registers fail with not same confirm pass
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="register-password"]').type(happyPass);
    cy.get('[name="register-confirm-password"]').type(diffHappyPass);
    cy.get('[name="register-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 7. Registers sucess, create game fails with empty game name
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="register-password"]').type(happyPass);
    cy.get('[name="register-confirm-password"]').type(happyPass);
    cy.get('[name="register-submit-button"]').click();
    // login success, create game then
    cy.get('[name="create-game-button"]').click();
    // no game name, jsut create
    cy.get('[name="modal-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 6. Create game A success, but create a game with same name failed
    // game A create success
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="game-name-input"]').type(happyGame);
    cy.get('[name="modal-submit-button"]').click();
    cy.contains(happyGame).should("be.visible");
    // create with same name again
    cy.get('[name="create-game-button"]').click();
    cy.get('[name="game-name-input"]').type(happyGame);
    cy.get('[name="modal-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 7. Upload a game success to game A
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[aria-label="Close"]').click();
    cy.get('[name="edit-game-button"]').click();

    // - 8. Create another game B success, but upload a same game A failed since game name same

    // - 9. Start game A, end Game A, check past session success since the game has history

    // - 10. the history exist but check that result faild, since no one player actually played that game

    // - 11. check past seesion of Game B but no historical data since not activated once

    // - 12. logout, login with wrong pass failed
  });
});
