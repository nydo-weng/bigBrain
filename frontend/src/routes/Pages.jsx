import { useState, useEffect } from "react";
import axios from "axios";
import { Route, Routes, Link, useNavigate } from "react-router-dom";

import Register from "../features/auth/Register";
import Login from "../features/auth/Login";
import Dashboard from "../features/dashboard/Dashboard";
import NavbarComponent from "../components/NavbarComponent";

function Pages() {
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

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
      {/* {token ? (
        <>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/register">Register</Link>
          &nbsp;|&nbsp;
          <Link to="/login">Login</Link>
        </>
      )}
      <hr /> */}
      <NavbarComponent /> {/* add navbar to all page */}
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