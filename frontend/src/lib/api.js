const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getToken() {
  return localStorage.getItem("greet_token") || "";
}

export function setAuthSession(token, user) {
  if (token) {
    localStorage.setItem("greet_token", token);
    localStorage.setItem("greet_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("greet_token");
    localStorage.removeItem("greet_user");
  }
  window.dispatchEvent(new Event("greet-auth-changed"));
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("greet_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

export async function uploadImageFile(file) {
  const token = getToken();
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/uploads/image`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Image upload failed");
  }
  return data;
}

export async function uploadAudioFile(file) {
  const token = getToken();
  const formData = new FormData();
  formData.append("audio", file);

  const response = await fetch(`${API_URL}/uploads/audio`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Audio upload failed");
  }
  return data;
}
