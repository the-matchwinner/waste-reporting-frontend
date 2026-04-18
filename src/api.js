// Use the dynamically injected API URL during build/deploy, or fallback to local java dev server
const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8081";

export const login = async (data) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const registerUser = async (data) => {
  return fetch(`${BASE_URL}/auth/register/user`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });
};

export const registerVolunteer = async (data) => {
  return fetch(`${BASE_URL}/auth/register/volunteer`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });
};

export const getReports = async () => {
  return fetch(`${BASE_URL}/reports`).then(res => res.json());
};

export const createReport = async (data, token) => {
  return fetch(`${BASE_URL}/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
};

export const claimReport = async (id, token) => {
  return fetch(`${BASE_URL}/reports/${id}/claim`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const resolveReport = async (id, data, token) => {
  return fetch(`${BASE_URL}/reports/${id}/resolve`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
};