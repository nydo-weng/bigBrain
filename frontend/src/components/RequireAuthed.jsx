import { Navigate } from "react-router-dom";

function RequireAuthed({ token, children }) {
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default RequireAuthed;
