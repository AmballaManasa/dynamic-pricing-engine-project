import { useState } from "react";
import axios from "axios";
import "./Register.css";

interface Props {
  setShowRegister: React.Dispatch<
    React.SetStateAction<boolean>
  >;
}

export default function Register({
  setShowRegister
}: Props) {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    gender: "",
    age: "",
    phoneNumber: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {

    e.preventDefault();

    try {

      const response = await axios.post(
        "http://localhost:8080/auth/register",
        formData
      );

      alert(response.data);

      setShowRegister(false);

    } catch (error) {

      alert("Registration Failed");
    }
  };

  return (

    <div className="register-container">

      <div className="grid-bg"></div>

      <form
        className="register-card"
        onSubmit={handleSubmit}
      >

        <h1>Create Account</h1>

        <p className="subtitle">
          Smart Dynamic Pricing Platform
        </p>

        <input
          type="text"
          name="name"
          placeholder="Enter Name"
          onChange={handleChange}
        />

        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          onChange={handleChange}
        />

        <input
          type="text"
          name="gender"
          placeholder="Enter Gender"
          onChange={handleChange}
        />

        <input
          type="number"
          name="age"
          placeholder="Enter Age"
          onChange={handleChange}
        />

        <input
          type="text"
          name="phoneNumber"
          placeholder="Enter Phone Number"
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          onChange={handleChange}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          onChange={handleChange}
        />

        <button type="submit">
          Register
        </button>

        <p className="bottom-text">

          Already have an account?

          <span
            onClick={() => setShowRegister(false)}
          >
            Login
          </span>

        </p>

      </form>

    </div>
  );
}