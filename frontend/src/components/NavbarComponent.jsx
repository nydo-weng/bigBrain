import { Link } from "react-router-dom";

// using bootstrap for style
import { Navbar, Nav, Container } from "react-bootstrap";

function NavbarComponent() {
  return (
    <Navbar bg="dark" variant="dark" expand="lg">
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
            {/* using as, render Nav.Link as Link */}
            <Nav.Link as={Link} to="/login">
              Login
            </Nav.Link>
            <Nav.Link as={Link} to="/register">
              Register
            </Nav.Link>
            <Nav.Link as={Link} to="/dashboard">
              Dashboard
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarComponent;
