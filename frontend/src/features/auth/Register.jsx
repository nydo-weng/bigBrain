import { useState } from "react";
import axios from "axios";

import Button from "react-bootstrap/Button";

function Register({ successJob }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5005/admin/auth/register",
        {
          email: email,
          password: password,
        }
      );
      const token = response.data.token;
      {
        /* save token in locastorage, update token spicy variable, navigate to dashboard */
      }
      successJob(token);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <h1>Register</h1>
      Email:{" "}
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="text"
      />
      <br />
      Password:{" "}
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="text"
      />
      <br />
      {/* <button onClick={register}>Register</button> */}
      <Button onClick={register} variant="primary">
        Register
      </Button>
    </>
  );
}

export default Register;