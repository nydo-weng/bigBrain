// hooks/useAuth.js
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const useAuth = () => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const navigate = useNavigate();

  // try - catch block wrap this while call this function
  const login = async (email, password) => {
    const response = await axios.post(
      "http://localhost:5005/admin/auth/login",
      {
        email: email,
        password: password,
      }
    );
    localStorage.setItem("token", response.data.token);
    setToken(response.data.token);
    navigate("/dashboard");
  };

  const register = async (email, password, name) => {
    const response = await axios.post(
      "http://localhost:5005/admin/auth/register",
      {
        email: email,
        password: password,
        name: name 
      }
    );
    localStorage.setItem("token", response.data.token);
    setToken(response.data.token);
    navigate("/dashboard");
  };

  const logout = async () => {
    await axios.post(
      "http://localhost:5005/admin/auth/logout",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    setToken(null);
    localStorage.removeItem("token");
    navigate("/login");
  };

  return { token, login, logout, register };
};

export default useAuth;
