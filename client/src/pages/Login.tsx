import { useState } from "react";
import axios from "axios";
import "./Login.css";

interface Props {
  setShowRegister: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Login({ setShowRegister }: Props) {

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {

    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    try {

      const response = await axios.post(
        "http://localhost:8080/auth/login",
        loginData
      );

      alert(response.data);

    } catch (error) {

      alert("Invalid Email or Password");
    }
  };

  return (

    <div className="login-container">

      <form
        className="login-card"
        onSubmit={handleSubmit}
      >

        <div className="logo-circle">
          ⚡
        </div>

        <h1>Dynamic Pricing Engine</h1>

        <p className="subtitle">
          AI Based Smart Pricing Management System
        </p>

        <div className="input-group">

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            onChange={handleChange}
          />

        </div>

        <div className="input-group">

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            onChange={handleChange}
          />

        </div>

        <button type="submit">
          Login
        </button>

        <div className="divider">
          <span>Secure Access</span>
        </div>

        <p className="bottom-text">

          Don't have an account?

          <span onClick={() => setShowRegister(true)}>
            Register
          </span>

        </p>

      </form>

    </div>
  );
}