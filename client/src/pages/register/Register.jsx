import React, { useState } from "react";
import upload from "../utils/upload.js";
import "./Register.scss";
import newRequest from "../utils/newRequst";
import { useNavigate } from "react-router-dom";

function Register() {
  const [file, setFile] = useState(null);
  const [user, setUser] = useState({
    username: "",
    email: "",
    password: "",
    img: "",
    country: "",
    isSeller: false,
    desc: "",
  });
  const [passwordRequirements, setPasswordRequirements] = useState({
    minLength: false,
    uniqueChars: false,
    mixedCase: false,
  });

    const [emailError, setEmailError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));

      if (name === "email") {
          validateEmail(value);
      }

    if (name === "password") {
      validatePassword(value);
    }
  };
    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.(com|net|org|edu|gov)$/;
        if (!emailRegex.test(email)) {
            setEmailError("Invalid email format. Must end in .com, .net, .org, .edu, or .gov");
        } else {
            setEmailError("");
        }
    };

  const validatePassword = (password) => {
    const minLength = password.length >= 8;

    const uniqueChars = new Set(password.split("")).size >= password.length * 0.5;

    const mixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);

    setPasswordRequirements({
      minLength,
      uniqueChars,
      mixedCase,
    });
  };

  const handleSeller = (e) => {
    setUser((prev) => {
      return { ...prev, isSeller: e.target.checked };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

      if (emailError) {
          alert("Please enter a valid email address.");
          return;
      }

    if (
      !passwordRequirements.minLength ||
      !passwordRequirements.uniqueChars ||
      !passwordRequirements.mixedCase
    ) {
      alert("Please meet all password requirements.");
      return;
    }

    const url = await upload(file);
    try {
      await newRequest.post("/auth/register", {
        ...user,
        img: url,
      });
      navigate("/");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="register">
      <form onSubmit={handleSubmit}>
        <div className="left">
          <h1>Create a new account</h1>
          <label htmlFor="">Username</label>
          <input
            name="username"
            type="text"
            placeholder="mosabbir"
            onChange={handleChange}
          />
          <label htmlFor="">Email</label>
          <input
            name="email"
            type="email"
            placeholder="email"
            onChange={handleChange}
          />
            {emailError && <p className="error">{emailError}</p>}
          <label htmlFor="">Password</label>
          <input name="password" type="password" onChange={handleChange} />
          <ul className="password-requirements">
            <li className={passwordRequirements.minLength ? "valid" : ""}>
              At least 8 characters
            </li>
            <li className={passwordRequirements.uniqueChars ? "valid" : ""}>
              50% unique characters
            </li>
            <li className={passwordRequirements.mixedCase ? "valid" : ""}>
              Contains uppercase and lowercase letters
            </li>
          </ul>
          <label htmlFor="">Profile Picture</label>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          <label htmlFor="">Country</label>
          <input
            name="country"
            type="text"
            placeholder="Bangladesh"
            onChange={handleChange}
          />
          <button type="submit">Register</button>
        </div>
        <div className="right">
          <h1>I want to become a seller</h1>
          <div className="toggle">
            <label htmlFor="">Activate the seller account</label>
            <label className="switch">
              <input type="checkbox" onChange={handleSeller} />
              <span className="slider round"></span>
            </label>
          </div>
          <label htmlFor="">Phone Number</label>
          <input
            name="phone"
            type="text"
            placeholder="017xxxxxxxx"
            onChange={handleChange}
          />
          <label htmlFor="">Description</label>
          <textarea
            placeholder="A short description of yourself"
            name="desc"
            id=""
            cols="30"
            rows="10"
            onChange={handleChange}
          ></textarea>
        </div>
      </form>
    </div>
  );
}

export default Register;