import { Link, useLocation } from "react-router-dom";

import LogoutButton from "./LogoutButton";

// using bootstrap for style
import { Navbar, Nav, Container } from "react-bootstrap";

function NavbarComponent({ token, logout }) {
  const location = useLocation(); // contain routing information e.g. /login, /register

  return (
    // <Navbar bg="dark" variant="dark" expand="lg">
    // disable the collapse
    <Navbar bg="dark" variant="dark">
      {/* center, limited width container */}
      <Container>
        {/* use to display website name, at top left of navbar */}
        <Navbar.Brand as={Link} to="/">
          BigBrain 🧠
        </Navbar.Brand>
        {/* Responsiveness: while page width become less, a humburger icon instead of show links in collapse */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        {/* Responsiveness: used with Toggle for small screen */}
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ml-auto">
            {token ? (
              // while already login, if at dashboard, only logout button on navbar
              <>
                {location.pathname !== "/dashboard" && (
                  <Nav.Link
                    as={Link}
                    to="/dashboard"
                    className="text-white px-3"
                    name="nav-dashboard"
                  >
                    Dashboard
                  </Nav.Link>
                )}
                <LogoutButton logout={logout} />
              </>
            ) : (
              // while not login, if not at login page, show login link in navbar, vice versa for register
              <>
                {location.pathname !== "/login" && (
                  <Nav.Link as={Link} to="/login" className="text-white px-3">
                    Login
                  </Nav.Link>
                )}
                {location.pathname !== "/register" && (
                  <Nav.Link
                    as={Link}
                    to="/register"
                    className="text-white px-3"
                  >
                    Register
                  </Nav.Link>
                )}
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarComponent;
