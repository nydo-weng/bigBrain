// hooks/useAuth.js
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const afterLogin = (response, setToken, navigate, email) => {
  localStorage.setItem("token", response.data.token);
  localStorage.setItem("email", email);
  setToken(response.data.token);
  navigate("/dashboard");

  console.log(localStorage);
};

const afterLogout = (setToken, navigate) => {
  setToken(null);
  localStorage.removeItem("token");
  localStorage.removeItem("email");
  navigate("/login");

  console.log(localStorage);
};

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
    afterLogin(response, setToken, navigate, email);
  };

  const register = async (email, password, name) => {
    const response = await axios.post(
      "http://localhost:5005/admin/auth/register",
      {
        email: email,
        password: password,
        name: name,
      }
    );
    afterLogin(response, setToken, navigate, email);
  };

  const logout = async () => {
    await axios.post(
      "http://localhost:5005/admin/auth/logout",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    afterLogout(setToken, navigate);
  };

  return { token, login, logout, register };
};

export default useAuth;
