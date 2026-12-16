import { useState } from "react";
import { loginUser, registerUser } from "./services/authService";
import "./Auth.css";

function Auth({ onLogin, initialMode = "login", onBack }) {
  const [isRegister, setIsRegister] = useState(initialMode === "register");
  const [role, setRole] = useState("TENANT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = isRegister
        ? await registerUser({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            password,
            role,
            address: address.trim(),
          })
        : await loginUser(email.trim().toLowerCase(), password);

      onLogin(user);
    } catch (err) {
      setError(err.message || "Authentication failed. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function quickDemoLogin(demoEmail, demoPassword) {
    setError("");
    setLoading(true);
    try {
      const user = await loginUser(demoEmail, demoPassword);
      onLogin(user);
    } catch (err) {
      setError(err.message || "Demo login failed. Start the backend server first.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-top-row">
          <h1>
            Smart<span>Rent.</span>
          </h1>
          {onBack && (
            <button type="button" className="auth-back-btn" onClick={onBack}>
              ← Home
            </button>
          )}
        </div>

        <h2>{isRegister ? "Create Account" : "Welcome Back!"}</h2>
        <p className="auth-subtitle">
          {isRegister
            ? "Join SmartRent to find or list rental homes"
            : "Sign in to access your SmartRent dashboard"}
        </p>

        {error && <div className="auth-error">{error}</div>}

        {isRegister && (
          <>
            <input
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <input
              placeholder="City / Address (e.g. Whitefield, Bengaluru)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </>
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {isRegister && (
          <>
            <label>Select Account Type</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="TENANT">Tenant</option>
              <option value="OWNER">Property Owner</option>
            </select>
          </>
        )}

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading
            ? "Please wait..."
            : isRegister
            ? "Register Now"
            : "Login"}
        </button>

        {!isRegister && (
          <div className="demo-box">
            <p>Quick Demo Accounts (after backend starts):</p>
            <div className="demo-actions">
              <button
                type="button"
                className="demo-btn"
                disabled={loading}
                onClick={() => quickDemoLogin("tenant@smartrent.com", "tenant123")}
              >
                Demo Tenant
              </button>
              <button
                type="button"
                className="demo-btn"
                disabled={loading}
                onClick={() => quickDemoLogin("owner@smartrent.com", "owner123")}
              >
                Demo Owner
              </button>
            </div>
          </div>
        )}

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "Don't have an account?"}
          <span
            onClick={() => {
              setError("");
              setIsRegister(!isRegister);
            }}
          >
            {isRegister ? " Login" : " Register"}
          </span>
        </p>
      </form>
    </div>
  );
}

export default Auth;
