import { Link } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";   {/* using bootstrap for style */}

function NavbarComponent() {
  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>   {/* center, limited width container */}
        <Navbar.Brand as={Link} to="/"> {/* use to display website name, at top left of navbar */}
          BigBrain 🧠
        </Navbar.Brand>{" "}
        <Navbar.Toggle aria-controls="basic-navbar-nav" />  {/* Responsiveness: while page width become less, a humburger icon instead of show links in collapse */}
        <Navbar.Collapse id="basic-navbar-nav"> {/* Responsiveness: used with Toggle for small screen */}
          <Nav className="ml-auto">
            <Nav.Link as={Link} to="/login">  {/* using as, render Nav.Link as Link */}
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
