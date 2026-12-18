const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL || "http://localhost:5173";

export function getAdminToken() {
  return localStorage.getItem("greet_admin_token") || "";
}

export function getAdminUser() {
  try {
    const raw = localStorage.getItem("greet_admin_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAdminSession(token, user) {
  if (token) {
    localStorage.setItem("greet_admin_token", token);
    localStorage.setItem("greet_admin_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("greet_admin_token");
    localStorage.removeItem("greet_admin_user");
  }
}

export async function adminRequest(path, options = {}) {
  const token = getAdminToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}
