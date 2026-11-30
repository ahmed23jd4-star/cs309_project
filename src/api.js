// One place for every call to the Express API.
// The API is on the same domain under /api (on Vercel, and locally through the "proxy" in package.json).
export const API_URL = (process.env.REACT_APP_API_URL || "/api").replace(/\/$/, "");

const TOKEN_KEY = "clf_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export const imageUrl = (id) => (id ? `${API_URL}/images/${id}` : null);

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: form || (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError("Cannot reach the server. It may be waking up, try again in a few seconds.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || "Request failed.", res.status, data.errors);
  return data;
}

// Builds "?a=1&b=2" from an object, skipping empty values.
export const toQuery = (params) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null)).toString();
  return qs ? `?${qs}` : "";
};
