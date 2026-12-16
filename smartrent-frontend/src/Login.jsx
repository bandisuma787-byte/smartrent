
import { useState } from 'react'
import './Login.css'

function Login({ onBack, onRegister, onLogin }) {
  const [role, setRole] = useState('Tenant')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function submit(e) {
    e.preventDefault()
    onLogin(email.trim().toLowerCase(), password, role)
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={submit}>
        <h2>Smart<span>Rent</span></h2>
        <h1>Welcome Back!</h1>
        <p>Login to find your perfect home.</p>

        <label>Login As</label>
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="Tenant">Tenant / User</option>
          <option value="Owner">Owner</option>
        </select>

        <label>Email Address</label>
        <input type="email" value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email" required />

        <label>Password</label>
        <input type="password" value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter password" required />

        <button className="auth-submit" type="submit">Login</button>

        <p className="auth-link">
          Don't have an account?
          <span onClick={onRegister}> Register</span>
        </p>

        <button className="back-btn" type="button" onClick={onBack}>
          Back to Home
        </button>
      </form>
    </div>
  )
}

export default Login
