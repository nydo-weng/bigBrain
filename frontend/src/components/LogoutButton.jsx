import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function LogoutButton({ logout }) {
  const navigate = useNavigate();
  const handleLogout = () => {
    logout(); // using function provided by parent component, so that parent knows there is a logout
    navigate("/login");
  };

  return (
    <Button variant="primary" onClick={handleLogout} size="sm">
      Logout
    </Button>
  );
}

export default LogoutButton;
