import React, { useState } from 'react';
import newRequst from '../utils/newRequst';
import { useNavigate } from 'react-router-dom';
import "./Login.scss";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [Error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await newRequst.post("/auth/login", { username, password });
      localStorage.setItem('currentUser', JSON.stringify(res.data));
      navigate("/");
    } catch (error) {
      setError(error.response.data);
    }
  };

  const handleGoogleLogin = () => {
    // Implement Google login functionality
  };

  const handleFacebookLogin = () => {
    // Implement Facebook login functionality
  };

  return (
    <div className="login">
      <form onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <label htmlFor="username">Username</label>
        <input
          name="username"
          type="text"
          placeholder="swagoto das"
          onChange={(e) => setUsername(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          name="password"
          type="password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
        {Error && <span>{Error.message}</span>}

        <div className="social-login">
          <button type="button" onClick={handleGoogleLogin}>Login with Google</button>
          <button type="button" className="facebook" onClick={handleFacebookLogin}>Login with Facebook</button>
        </div>
      </form>
    </div>
  );
};

export default Login;
