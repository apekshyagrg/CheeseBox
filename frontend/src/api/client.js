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
  // form: { identifier, password }. One login for users and admins.
  login: (form) => api("/api/auth/login", { method: "POST", body: form }),
  logout: () => api("/api/auth/logout", { method: "POST" }),
  me: () => api("/api/auth/me"),
};

function toQuery(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== "" && v != null);
  return new URLSearchParams(clean).toString();
}

// Admin-only endpoints. The backend rejects anyone who is not an admin.
export const adminApi = {
  stats: () => api("/api/admin/stats"),
  listUsers: (params = {}) => api(`/api/admin/users?${toQuery(params)}`),
  getUser: (id) => api(`/api/admin/users/${id}`),
  createUser: (form) => api("/api/admin/users", { method: "POST", body: form }),
  updateUser: (id, form) => api(`/api/admin/users/${id}`, { method: "PUT", body: form }),
  updateRole: (id, role) =>
    api(`/api/admin/users/${id}/role`, { method: "PATCH", body: { role } }),
  deleteUser: (id) => api(`/api/admin/users/${id}`, { method: "DELETE" }),
};
