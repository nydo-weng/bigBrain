import { Navigate } from "react-router-dom";

function RedirectIfAuthed({ token, children }) {
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default RedirectIfAuthed;
