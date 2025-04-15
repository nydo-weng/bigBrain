import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function LogoutButton({ onLogout = () => {} }) {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    onLogout(); // using function provided by parent component, so that parent knows there is a logout
    navigate("/login");
  };

  return (
    <Button variant="primary" onClick={handleLogout} size="sm">
      Logout
    </Button>
  );
}

export default LogoutButton;
