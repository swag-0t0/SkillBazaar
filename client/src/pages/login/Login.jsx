import React, { useState } from 'react'
import "./Login.scss"

const Login = () => {

  const [username,setUsername]=useState("")
  const [password,setPassword] = useState("")
  const [Error,setPError] =useState(null)

  const handleSubmit = async(e)=>
  {
   try {
     e.preventDefault()
     const res = await axios.post("http://locahost:8800/api/auth/login",{
       username,
       password,
     })
     console.log(res.data)
   } catch (error) {
    setPError(err);
    console.log(err)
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
      {Error && Error}
    </form>
  </div>
  )
}

export default Login