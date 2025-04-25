# UI Testing - Unhappy Path
This test file is designed to verify how the frontend handles **invalid user actions and edge cases**. It ensures that the frontend responds to errors and provide proper feedback  

The goal is to simulate mistakes that users might realistically make and confirm that the web handles them properly with meaningful error messages and no crashes.
## Steps and Rationale
### 1. Registration Failures
**Steps:**
- Attempt to register with an empty name.
- Attempt to register with a missing email.
- Attempt to register with an invalid email format.
- Attempt to register with an empty password.
- Attempt to register with a password that is too short.
- Attempt to register with mismatched confirmation password.  
  
**Rationale:**
Each of these cases checks the frontend validation during registration. Proper handling ensures that users get immediate and helpful feedback before reaching backend errors.
### 2. Registration Success + Game Creation failed
**Steps:**
- Successfully register with valid inputs.
- Try to create a game without entering a game name.
- Create a game with a valid unique name (Game A).
- Try to create another game using the same name as Game A.

**Rationale:**
This section tests a mixture of success and failure scenarios:
- Validating required fields in the game creation modal.
- Ensuring empty game names are not allowed.
- Ensuring duplicate game names are not allowed
### 3. Game Upload Behavior
**Steps:**
- Upload a valid game JSON to Game A, should succeed.
- Create another game (Game B) and attempt to upload the same JSON (which has a conflicting name), should fail.
  
**Rationale:**
This validates that the frontend correctly prevents JSON uploads that would result in name duplicate. It also ensures the success path for valid uploads works.
### 4. Session Flow and Result Checking
**Steps:**
- Start and immediately end a session for Game A.
- Attempt to view results (expect no results).
- View past sessions of Game A (should show history).
- View past sessions of Game B (should show none, as it was never started).

**Rationale:**
This section ensures that the session and result management logic works correctly even when no players participate. It confirms that
- Does not crash or break with empty data.
- Still tracks and shows empty history when appropriate.
### 5. Logout, Login Failure, Login Success
**Steps:**
- Log out of the admin account.
- Try to log in with the wrong password (should fail).
- Log in with the correct password (should succeed).
- Check if previously created games (A and B) are still present.
  
**Rationale:**
Tests authentication flow and persistence:
- Confirm login error feedback is displayed.
- Validate that game data is preserved across sessions.

## Error Handling Verification
- Every error-triggering step expects to see an error popup with "Error:".