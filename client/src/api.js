const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    // no body
  }

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export const api = {
  register: (name, email, password) =>
    request("/auth/register", { method: "POST", body: { name, email, password } }),
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password } }),
  me: (token) => request("/auth/me", { token }),

  submitApplication: (payload, token) =>
    request("/applications", { method: "POST", body: payload, token }),
  myApplication: (token) => request("/applications/me", { token }),
  listApplications: (token, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/applications${qs ? `?${qs}` : ""}`, { token });
  },
  reviewApplication: (id, status, reviewNotes, token) =>
    request(`/applications/${id}`, { method: "PATCH", body: { status, reviewNotes }, token }),

  listBroadcasts: (token) => request("/broadcasts", { token }),
  sendBroadcast: (title, message, audience, token) =>
    request("/broadcasts", { method: "POST", body: { title, message, audience }, token }),
};
