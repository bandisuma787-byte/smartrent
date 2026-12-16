
import { useState } from 'react'
import './Login.css'

function Registration({ onBack, onLogin, onRegister }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    role: 'Tenant',
    password: '',
    confirmPassword: ''
  })

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function submit(e) {
    e.preventDefault()

    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match.')
      return
    }

    if (form.password.length < 6) {
      alert('Password must contain at least 6 characters.')
      return
    }

    onRegister({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      mobile: form.mobile.trim(),
      role: form.role,
      password: form.password
    })
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={submit}>
        <h2>Smart<span>Rent</span></h2>
        <h1>Create Account</h1>
        <p>Join SmartRent today!</p>

        <label>Full Name</label>
        <input name="name" value={form.name} onChange={update}
          placeholder="Enter your name" required />

        <label>Email Address</label>
        <input name="email" type="email" value={form.email} onChange={update}
          placeholder="Enter your email" required />

        <label>Mobile Number</label>
        <input name="mobile" type="tel" value={form.mobile} onChange={update}
          placeholder="Enter mobile number" pattern="[0-9]{10}" required />

        <label>Register As</label>
        <select name="role" value={form.role} onChange={update}>
          <option value="Tenant">Tenant / User</option>
          <option value="Owner">Property Owner</option>
        </select>

        <label>Password</label>
        <input name="password" type="password" value={form.password}
          onChange={update} placeholder="Create password" required />

        <label>Confirm Password</label>
        <input name="confirmPassword" type="password"
          value={form.confirmPassword} onChange={update}
          placeholder="Confirm password" required />

        <button className="auth-submit" type="submit">Register</button>

        <p className="auth-link">
          Already have an account?
          <span onClick={onLogin}> Login</span>
        </p>

        <button className="back-btn" type="button" onClick={onBack}>
          Back to Home
        </button>
      </form>
    </div>
  )
}

export default Registration
