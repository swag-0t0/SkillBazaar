import React, { useState } from "react";
import upload from "../utils/upload.js";
import "./Register.scss";
import newRequest from "../utils/newRequst";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const initialSeller =
    new URLSearchParams(window.location.search).get("seller") === "true";

  const [file, setFile] = useState(null);
  const [user, setUser] = useState({
    username: "",
    email: "",
    password: "",
    img: "",
    country: "",
    isSeller: initialSeller,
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
      setEmailError(
        "Invalid email format. Must end in .com, .net, .org, .edu, or .gov"
      );
    } else {
      setEmailError("");
    }
  };

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const uniqueChars =
      new Set(password.split("")).size >= password.length * 0.5;
    const mixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);

    setPasswordRequirements({
      minLength,
      uniqueChars,
      mixedCase,
    });
  };

  const handleSeller = (e) => {
    setUser((prev) => ({ ...prev, isSeller: e.target.checked }));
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

    const url = file ? await upload(file) : "";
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
      <div className="register-shell">
        <div className="register-header">
          <span className="badge">Get Started</span>
          <h1>Create your SkillBazaar account</h1>
          <p>
            Join as a client to hire top talent, or enable a seller account to
            offer your digital services.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="left">
            <h2>Account Details</h2>

            <div className="field">
              <label htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                name="username"
                type="text"
                placeholder="e.g. mosabbir"
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                onChange={handleChange}
                required
              />
              {emailError && <p className="error">{emailError}</p>}
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                name="password"
                type="password"
                placeholder="Create a strong password"
                onChange={handleChange}
                required
              />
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
            </div>

            <div className="field">
              <label htmlFor="reg-avatar">Profile Picture</label>
              <input
                id="reg-avatar"
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-country">Country</label>
              <input
                id="reg-country"
                name="country"
                type="text"
                placeholder="Bangladesh"
                onChange={handleChange}
              />
            </div>

            <button type="submit">Create Account</button>

            <p className="signin-hint">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>

          <div className="right">
            <h2>Seller Profile (Optional)</h2>

            <div className="toggle">
              <div>
                <span className="toggle-title">Activate seller account</span>
                <span className="toggle-desc">
                  Publish gigs and accept orders from clients
                </span>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={user.isSeller}
                  onChange={handleSeller}
                />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="field">
              <label htmlFor="reg-phone">Phone Number</label>
              <input
                id="reg-phone"
                name="phone"
                type="text"
                placeholder="017xxxxxxxx"
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-desc">Description</label>
              <textarea
                id="reg-desc"
                placeholder="A short introduction about your skills and experience"
                name="desc"
                rows="7"
                onChange={handleChange}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
