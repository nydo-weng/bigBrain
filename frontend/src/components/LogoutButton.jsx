import { useNavigate } from "react-router-dom";

import errorHandler from "../utils/errorHandler";

import { Button } from "react-bootstrap";

function LogoutButton({ logout }) {
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await logout(); // using function provided by parent component, so that parent knows there is a logout
      navigate("/login");
    } catch (err) {
      errorHandler(err, "Failed to logout.");
    }
  };

  return (
    <Button
      variant="primary"
      onClick={handleLogout}
      size="sm"
      name="nav-logout-button"
    >
      Logout
    </Button>
  );
}

export default LogoutButton;
