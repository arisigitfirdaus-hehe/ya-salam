import api from "./api";

export async function loginStaff({ login, password, remember }) {
  const response = await api.post("/login", { login, password, remember });
  return response.data;
}

export async function logoutStaff(token) {
  if (!token) return;

  try {
    await api.post(
      "/logout",
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } catch {
    return null;
  }
}
