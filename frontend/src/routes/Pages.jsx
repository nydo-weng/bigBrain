import { useState } from "react";
import axios from "axios";
import { Route, Routes, useNavigate } from "react-router-dom";

import Register from "../features/auth/Register";
import Login from "../features/auth/Login";
import Dashboard from "../features/dashboard/Dashboard";
import NavbarComponent from "../components/NavbarComponent";

function Pages() {
  // get token from localStorage
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const navigate = useNavigate();

  // save token after login/register(login anyway)
  const successJob = (token) => {
    localStorage.setItem("token", token);
    setToken(token);
    navigate("/dashboard");
  };

  const logout = async () => {
    try {
      await axios.post(
        "http://localhost:5005/admin/auth/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setToken(null);
      localStorage.removeItem("token");
      navigate("/login");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      {/* add navbar to all page */}
      <NavbarComponent token={token} logout={logout} />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/register"
          element={<Register successJob={successJob} />}
        />
        <Route path="/login" element={<Login successJob={successJob} />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </>
  );
}

export default Pages;
