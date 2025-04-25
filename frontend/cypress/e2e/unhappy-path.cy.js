/* eslint-disable no-undef */

// please enter "npm run cpyress" at bigbrain/frontend to start the ui test
import "cypress-file-upload";

describe("unhappy path spec", () => {
  const unHappyEmail = `Bademail_${Date.now()}`;
  const happyEmail = `email_${Date.now()}@test.com`;

  const unHappyPass = "123";
  const diffHappyPass = "123456788";
  const happyPass = "123456789";

  const happyName = "tester";

  const baseUrl = "http://localhost:3000";

  const happyGame = `game${Date.now()}`;

  const changeGame = `changeGame${Date.now()}`;

  it("unhappy path", () => {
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
    cy.get('[name="upload-game-button"]').click();
    cy.get('input[name="file-upload-input"]').attachFile(
      "../../public/testgame.json"
    );
    cy.get('[name="modal-submit-button"]').click();
    // game name should be visible since upload success
    cy.contains("Game by json").should("be.visible");

    // - 8. Create another game B success, but upload a same game A failed since game name same
    cy.get('[name="create-game-button"]').click();
    cy.get('[name="game-name-input"]').type(changeGame);
    cy.get('[name="modal-submit-button"]').click();
    cy.get(`[data-testid=edit-game-button${changeGame}]`).click();
    cy.get('[name="upload-game-button"]').click();
    cy.get('input[name="file-upload-input"]').attachFile(
      "../../public/testgame.json"
    );
    cy.get('[name="modal-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");

    // - 9. Start game A, end Game A, check that result faild, since no one player actually played that game
    cy.get('[name="nav-dashboard"]').click();
    cy.get('[data-testid="game-toggle-buttonGame by json"]').click();
    cy.get('[aria-label="Close"]').click();
    cy.get('[data-testid="game-toggle-buttonGame by json"]').click();
    cy.get('[name="show-result-button"]').click();
    // The result has no thing there
    cy.contains("This session has no available results").should("be.visible");

    // - 10. Check past seesion of game A success, since the game has history, even the session result is empty
    cy.get('[name="result-back-dashboard"]').click();
    cy.get('[data-testid="game-past-buttonGame by json"]').click();
    // The past session has record
    cy.contains("View details").should("be.visible");

    // - 11. check past seesion of Game B but no historical data since not activated once
    cy.get('[name="nav-dashboard"]').click();
    cy.get(`[data-testid=game-past-button${changeGame}]`).click();
    // the past session has no record
    cy.contains("There are no historical session_id.").should("be.visible");

    // - 12. logout, login with wrong pass failed
    cy.get('[name="nav-logout-button"]').click();
    // make sure locate at login screen
    cy.visit(`${baseUrl}/login`);
    // login
    cy.get('[name="login-email"]').type(happyEmail);
    cy.get('[name="login-pass"]').type(diffHappyPass);
    cy.get('[name="login-submit-button"]').click();
    // error popup will visible with message
    cy.contains("Error:").should("be.visible");
    // stay at login page while login failed
    cy.contains("Create your account").should("be.visible");

    // - 13. login again check if game still exist
    cy.get('[data-testid="error-alert-close"]').click();
    cy.get('[name="login-pass"]').clear().type(happyPass);
    cy.get('[name="login-submit-button"]').click();
    // game A is there
    cy.contains("Game by json").should("be.visible");
    // game B is there
    cy.contains(`${changeGame}`).should("be.visible");
  });
});
