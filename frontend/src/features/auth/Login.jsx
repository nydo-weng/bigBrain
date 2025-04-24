import { useState } from "react";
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

function Login({ login }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showError, setShowError] = useState(false); // use for ErrorAlert

  const handleLogin = async (e) => {
    e.preventDefault();
    // // login local verify go here.

    // uncomment here before submit
    if (!email.trim()) {
      setErrorMessage("Email is required.");
      setShowError(true);
      return;
    }

    if (!password.trim()) {
      setErrorMessage("Password is required.");
      setShowError(true);
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      setShowError(true);
      return;
    }

    try {
      await login(email, password);
      setErrorMessage("");
      setShowError(false);
    } catch (err) {
      errorHandler(err, "Failed to login");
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
        minHeight: "calc(100vh - 56px)", // navbar height is 8 + 40 + 8 = 56 px, minuse it to avoid scroll
        paddingTop: "10vh", // "Login" text has gap with navbar
      }}
    >
      <Row className="w-100">
        {/* Responsiveness: at md and bigger screen, the col take 6/12, at lg and bigger screen, the col take 4/12, 12 is default number of col in bootstrap, max-auto for centering */}
        <Col md={6} lg={4} className="mx-auto">
          <h1 className="text-center mb-4">Login</h1>

          {/* Show ErrorAlert while errorMessage has some value */}
          <ErrorAlert
            errorMessage={errorMessage}
            showError={showError}
            setShowError={setShowError}
          />

          <Form onSubmit={handleLogin}>
            {/* Form.Group used to combined thing make form layout clear, controlId is a unique identify used for Form.Control */}
            <Form.Group controlId="formBasicEmail" className="mb-3">
              <Form.Label>Email address</Form.Label>
              {/* Form.Control used to create input, like <input> */}
              <Form.Control
                type="text"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                name="login-email"
              />
            </Form.Group>

            <Form.Group controlId="formBasicPassword" className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                name="login-pass"
              />
            </Form.Group>

            <Button
              variant="primary"
              type="submit"
              className="w-100"
              name="login-submit-button"
            >
              Login
            </Button>

            <div className="text-center">
              <hr />
              New to BigBrian? <Link to="/register">
                Create your account
              </Link>{" "}
              and start hosting games!
            </div>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}
export default Login;
