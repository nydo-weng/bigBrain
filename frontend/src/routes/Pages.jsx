import { Route, Routes } from "react-router-dom";

import useAuth from "../features/auth/useAuth";
import Register from "../features/auth/Register";
import Login from "../features/auth/Login";
import Dashboard from "../features/dashboard/Dashboard";
import NavbarComponent from "../components/NavbarComponent";

function Pages() {
  // use custome hook to manage token
  const { token, login, logout, register } = useAuth();

  return (
    <>
      {/* add navbar to all page */}
      <NavbarComponent token={token} logout={logout} />
      <Routes>
        <Route path="/" element={<Login login={login} />} />
        <Route path="/register" element={<Register register={register} />} />
        <Route path="/login" element={<Login login={login} />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </>
  );
}

export default Pages;
