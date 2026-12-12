// One place that talks to the backend.
// credentials: "include" makes the browser send/receive the httpOnly "token" cookie.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function api(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = res.status;
    throw error;
  }
  return data;
}

export const authApi = {
  register: (form) => api("/api/auth/register", { method: "POST", body: form }),
  login: (form) => api("/api/auth/login", { method: "POST", body: form }),
  logout: () => api("/api/auth/logout", { method: "POST" }),
  me: () => api("/api/auth/me"),
};
