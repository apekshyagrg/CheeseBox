// One place that talks to the backend.
// credentials: "include" makes the browser send/receive the httpOnly "token" cookie.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function api(path, { method = "GET", body } = {}) {
  let res;
  const isForm = body instanceof FormData;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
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

export const fileUrl = (path) => `${API_URL}${path}`;

export const postApi = {
  list: () => api("/api/posts"),
  create: (formData) => api("/api/posts", { method: "POST", body: formData }),
  update: (id, caption) => api(`/api/posts/${id}`, { method: "PUT", body: { caption } }),
  remove: (id) => api(`/api/posts/${id}`, { method: "DELETE" }),
};

export const profileApi = {
  upload: (formData) => api("/api/profile/avatar", { method: "PUT", body: formData }),
  remove: () => api("/api/profile/avatar", { method: "DELETE" }),
};

export const eventApi = {
  list: () => api("/api/events"),
  save: (id, formData) => api(id ? `/api/events/${id}` : "/api/events", { method: id ? "PUT" : "POST", body: formData }),
  remove: (id) => api(`/api/events/${id}`, { method: "DELETE" }),
};
