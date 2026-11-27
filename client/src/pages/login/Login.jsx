import React, { useState } from "react";
import newRequst from "../utils/newRequst";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "./Login.scss";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [formErrors, setFormErrors] = useState({
    username: false,
    password: false,
  });

  const navigate = useNavigate();
  const location = useLocation();

  const validateForm = () => {
    const errors = {
      username: username.trim() === "",
      password: password.trim() === "",
    };

    setFormErrors(errors);
    return !errors.username && !errors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    try {
      const res = await newRequst.post(
        "/auth/login",
        { username, password },
        {
          withCredentials: true,
        }
      );

      localStorage.setItem("currentUser", JSON.stringify(res.data));
      localStorage.setItem("token", res.data.token);

      handleLoginSuccess();
    } catch (err) {
      console.error("Login error:", err);
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError({ message: "Connection error. Please try again later." });
      }
    }
  };

  const handleGoogleLoginSuccess = async (credentialResponse) => {
    try {
      const res = await newRequst.post(
        "/auth/google",
        { credential: credentialResponse.credential },
        { withCredentials: true }
      );

      localStorage.setItem("currentUser", JSON.stringify(res.data));
      localStorage.setItem("token", res.data.token);
      handleLoginSuccess();
    } catch (err) {
      console.error("Google login error:", err);
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError({
          message: "Error signing in with Google. Please try again.",
        });
      }
    }
  };

  const handleGoogleLoginError = (errorResponse) => {
    let errorMessage = "Google sign in was unsuccessful. Please try again.";

    if (errorResponse) {
      if (errorResponse.error === "invalid_client") {
        errorMessage =
          "Authentication configuration error. Please contact support.";
      } else if (errorResponse.error === "popup_closed_by_user") {
        errorMessage = "Sign-in was cancelled. Please try again.";
      } else if (errorResponse.error) {
        errorMessage = `Error: ${errorResponse.error}`;
      }
    }

    setError({ message: errorMessage });
  };

  const handleLoginSuccess = () => {
    const redirectTo = location.state?.from || "/";
    window.location.href = redirectTo;
    navigate(redirectTo);
  };

  return (
    <div className="login-container">
      <div className="login-image-section">
        <img src="/img/login_cover1.jpg" alt="SkillBazaar Login" />
        <div className="image-scrim" />
        <div className="overlay">
          <span className="auth-badge">SkillBazaar Marketplace</span>
          <h2>Welcome back to SkillBazaar</h2>
          <p>
            Connect with verified freelance specialists and manage your orders,
            gigs, and messages in one place.
          </p>
        </div>
      </div>

      <div className="login-form-section">
        <form onSubmit={handleSubmit}>
          <h1>Sign in to your account</h1>
          <p className="form-subtitle">
            Enter your credentials to access your dashboard
          </p>

          <div className="input-group">
            <label htmlFor="username">Username or Email</label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your username or email"
              onChange={(e) => {
                setUsername(e.target.value);
                if (formErrors.username) {
                  setFormErrors({ ...formErrors, username: false });
                }
              }}
              className={formErrors.username ? "error-input" : ""}
            />
            {formErrors.username && (
              <div className="input-error">Username/Email is required</div>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              onChange={(e) => {
                setPassword(e.target.value);
                if (formErrors.password) {
                  setFormErrors({ ...formErrors, password: false });
                }
              }}
              className={formErrors.password ? "error-input" : ""}
            />
            {formErrors.password && (
              <div className="input-error">Password is required</div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="login-button">
              Sign In
            </button>
          </div>

          {error && (
            <div className="error-message">
              {error.message || (typeof error === "string" ? error : "Incorrect username or password!")}
            </div>
          )}

          <div className="divider">
            <span>or continue with</span>
          </div>

          <div className="social-login">
            <div className="google-login-button">
              <GoogleLogin
                onSuccess={handleGoogleLoginSuccess}
                onError={handleGoogleLoginError}
                useOneTap={false}
                size="large"
                text="continue_with"
                shape="rectangular"
                width="100%"
              />
            </div>
          </div>

          <p className="signup-link">
            Don&apos;t have an account? <Link to="/register">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
