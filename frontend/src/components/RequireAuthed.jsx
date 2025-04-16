import { Navigate } from "react-router-dom";

function RequireAuthed({ token, children }) {
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  console.log(children)
  return children;
}

export default RequireAuthed;