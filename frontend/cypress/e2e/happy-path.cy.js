/* eslint-disable no-undef */

// please enter "npm run cpyress" at bigbrain/frontend to start the ui test
describe("happy path spec", () => {
  const happyEmail = `email_${Date.now()}@test.com`;
  const happyPass = "123456789";
  const happyName = "tester";
  const baseUrl = "http://localhost:3000";
  const happyGame = `game${Date.now()}`;
  const changeGame = `changeGame${Date.now()}`;
  const thumbnail =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQw4VrKw87n9H74GqLn5pbCnUuXuzqIj-K2xQ&s";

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
    // Dashboard will visible if login
    cy.contains("Dashboard").should("be.visible");

    // - 2. Creates a new game successfully
    cy.get('[name="create-game-button"]').click();
    cy.get('[name="game-name-input"]').type(happyGame);
    cy.get('[name="modal-submit-button"]').click();
    // game name should be visible if created
    cy.contains(happyGame).should("be.visible");

    // - 3. Updates the thumbnail and name of the game successfully
    cy.get('[name="edit-game-button"]').click();
    cy.get('[name="name"]').clear().type(changeGame);
    cy.get('[name="thumbnail"]').clear().type(thumbnail);
    cy.get('[name="game-edit-submit"]').click();
    // new game name should visible if changed
    cy.contains(changeGame).should("be.visible");
    // old game name should not visible since it has been changed
    cy.contains(happyGame).should("not.exist");

    // - 4. Starts a game successfully
    cy.get('[name="game-toggle-button"]').click();
    // in session should visible to indicate game started
    cy.contains("in session").should("be.visible");

    // - 5. Ends a game successfully (yes, no one will have played it)
    // close the copy modal
    cy.get('[aria-label="Close"]').click();
    cy.get('[name="game-toggle-button"]').click();
    // in session should not visible since game is not active
    cy.contains("in session").should("not.exist");

    // - 6. Loads the results page successfully
    cy.get('[name="show-result-button"]').click();
    // Back to Dashboard will be visible in result page
    cy.contains("Back to Dashboard").should("be.visible");

    // - 7. Logs out of the application successfully
    cy.get('[name="nav-logout-button"]').click();
    // logout will back to login page which contains create your account
    cy.contains("Create your account").should("be.visible");

    // - 8. Logs back into the application successfully
    // make sure locate at login screen
    cy.visit(`${baseUrl}/login`);
    // login
    cy.get('[name="login-email"]').type(happyEmail);
    cy.get('[name="login-pass"]').type(happyPass);
    cy.get('[name="login-submit-button"]').click();
    // Dashboard will visible if login
    cy.contains("Dashboard").should("be.visible");
  });
});
