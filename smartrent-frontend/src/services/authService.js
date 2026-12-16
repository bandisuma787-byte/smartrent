import { API_URL } from "./api";

const USERS_API = `${API_URL}/api/users`;

function persistAuth(data) {
  const user = {
    id: data.id,
    name: data.name || (data.email ? data.email.split("@")[0] : "User"),
    email: data.email,
    phone: data.phone || "",
    role: (data.role || "TENANT").replace(/^ROLE_/, ""),
    address: data.address || "",
    verified: Boolean(data.verified),
  };

  if (data.token) {
    localStorage.setItem("token", data.token);
  }
  localStorage.setItem("smartrentUser", JSON.stringify(user));
  localStorage.setItem("email", user.email || "");
  localStorage.setItem("role", user.role);

  return user;
}

export async function loginUser(email, password) {
  const response = await fetch(`${USERS_API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error((data && (data.error || data.message)) || "Invalid email or password");
  }

  return persistAuth(data);
}

export async function registerUser({ name, email, phone, password, role, address }) {
  const response = await fetch(`${USERS_API}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, phone, password, role, address }),
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error((data && (data.error || data.message)) || "Registration failed");
  }

  return persistAuth(data);
}

export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("smartrentUser");
  localStorage.removeItem("email");
  localStorage.removeItem("role");
}
