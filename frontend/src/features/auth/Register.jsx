import { useState, useRef } from "react";
import { Link } from "react-router-dom";

import ErrorAlert from "../../components/ErrorAlert";
import errorHandler from "../../utils/errorHandler";

// using bootstrap for style
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";

// uncomment here before submit
const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

function Register({ register }) {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false); // use for ErrorAlert

  const passwordRef = useRef();

  const handleRegister = async (e) => {
    e.preventDefault();
    // register local verify go here.

    // uncomment here before submit
    if (!userName.trim()) {
      setErrorMessage("Username is required!");
      setShowError(true);
      return;
    }

    if (!email.trim()) {
      setErrorMessage("Email is required!");
      setShowError(true);
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      setShowError(true);
      return;
    }

    if (!password.trim()) {
      setErrorMessage("Password is required!");
      setShowError(true);
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      setShowError(true);
      setPassword("");
      setConfirmPassword("");
      passwordRef.current.focus();
      return;
    }

    if (!confirmPassword.trim()) {
      setErrorMessage("ConfirmPassword is required!");
      setShowError(true);
      return;
    }

    // before send to server, verify the confirm password localy first
    if (password !== confirmPassword) {
      setErrorMessage(
        "The two passwords don't match, please re-enter your password!"
      );
      setShowError(true);
      setPassword("");
      setConfirmPassword("");
      passwordRef.current.focus();
      return;
    }

    try {
      await register(email, password, userName);
      setErrorMessage("");
      setShowError(false);
    } catch (err) {
      errorHandler(err, "Failed to register");
      const errorMsg = err.response
        ? err.response.data.error
        : "Unexpected error occurred.";
      setErrorMessage(errorMsg);
      setShowError(true);
    }
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-start"
      style={{
        minHeight: "calc(100vh - 56px)", // navbar height is * + 40 + 8 = 56 px, minuse it to avoid scroll
        paddingTop: "10vh", // "Register" text has gap with navbar
      }}
    >
      <Row className="w-100">
        {/* Responsiveness: at md and bigger screen, the col take 6/12, at lg and bigger screen, the col take 4/12, 12 is default number of col in bootstrap, max-auto for centering */}
        <Col md={6} lg={4} className="mx-auto">
          <h1 className="text-center mb-4">Register</h1>

          {/* Show ErrorAlert while errorMessage has some value */}
          <ErrorAlert
            errorMessage={errorMessage}
            showError={showError}
            setShowError={setShowError}
          />

          <Form onSubmit={handleRegister}>
            {/* Form.Group used to combined thing make form layout clear, controlId is a unique identify used for Form.Control */}
            <Form.Group controlId="formBasicName" className="mb-3">
              <Form.Label>User name</Form.Label>
              {/* Form.Control used to create input, like <input> */}
              <Form.Control
                type="text"
                placeholder="Enter user name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                name="register-name"
              />
            </Form.Group>

            <Form.Group controlId="formBasicEmail" className="mb-3">
              <Form.Label>Email address</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                name="register-email"
              />
            </Form.Group>

            <Form.Group controlId="formBasicPassword" className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                ref={passwordRef}
                name="register-password"
              />
            </Form.Group>

            <Form.Group controlId="formBasicConfirmPassword" className="mb-3">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password again"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                name="register-confirm-password"
              />
            </Form.Group>

            <Button
              variant="primary"
              type="submit"
              className="w-100"
              name="register-submit-button"
            >
              Register
            </Button>
            <hr />
            <div className="mt-3">
              Already have an account? <Link to="/login">Login</Link> now!
            </div>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}

export default Register;
