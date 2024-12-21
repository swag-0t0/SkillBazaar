import React, { useState } from 'react'
import axios from "axios";
import "./Login.scss"
import newRequst from '../utils/newRequst';
import { useNavigate } from 'react-router-dom';

const Login = () => {

  const [username,setUsername]=useState("")
  const [password,setPassword] = useState("")
  const [Error,setError] =useState(null)

  const navigate = useNavigate();

  const handleSubmit = async(e)=>
  {
    e.preventDefault()
   try {
    
    const res = await newRequst.post("/auth/login",{username,password})

    localStorage.setItem('currentUser',JSON.stringify(res.data))
    navigate("/")


   } catch (error) {
    setError(error.response.data);
   }
  }
 
  return (
    <div className="login">
    <form onSubmit={handleSubmit}>
      <h1>Sign in</h1>
      <label htmlFor="">Username</label>
      <input
        name="username"
        type="text"
        placeholder="swagoto das"
        onChange={(e) => setUsername(e.target.value)}
      />

      <label htmlFor="">Password</label>
      <input
        name="password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit">Login</button>
      {Error && Error.message}
    </form>
  </div>
  )
}

export default Login