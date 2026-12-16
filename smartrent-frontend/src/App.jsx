import { useState } from "react";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import Home from "./Home";
import { logoutUser } from "./services/authService";
import "./Modal.css";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("smartrentUser");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("home");

  function logout() {
    logoutUser();
    setUser(null);
    setPage("home");
  }

  if (user) {
    return (
      <Dashboard
        user={user}
        onUserUpdate={(updated) => {
          localStorage.setItem("smartrentUser", JSON.stringify(updated));
          setUser(updated);
        }}
        onLogout={logout}
      />
    );
  }

  if (page === "login" || page === "register") {
    return (
      <Auth
        initialMode={page}
        onBack={() => setPage("home")}
        onLogin={(newUser) => setUser(newUser)}
      />
    );
  }

  return (
    <Home
      onLoginClick={() => setPage("login")}
      onRegisterClick={() => setPage("register")}
    />
  );
}

export default App;
