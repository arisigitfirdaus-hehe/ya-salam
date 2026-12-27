const AUTH_STORAGE_KEY = "yasalam_staff_auth";

export const STAFF_ROLES = ["kasir", "dapur", "admin"];

const ROLE_HOME = {
  kasir: "#kasir",
  dapur: "#dapur",
  admin: "#admin",
};

export function getRoleHome(role) {
  return ROLE_HOME[String(role || "").toLowerCase()] || null;
}

function safeParse(raw) {
  try {
    const data = JSON.parse(raw);
    const role = String(data?.role || data?.user?.role || "").toLowerCase();

    if (!data?.token || !STAFF_ROLES.includes(role)) {
      return null;
    }

    if (data.expires_at) {
      const expiresAt = Date.parse(data.expires_at);
      if (!Number.isNaN(expiresAt) && expiresAt <= Date.now()) {
        return null;
      }
    }

    return { ...data, role };
  } catch {
    return null;
  }
}

export function getStoredAuth() {
  if (typeof window === "undefined") return null;

  for (const storage of [window.localStorage, window.sessionStorage]) {
    const raw = storage.getItem(AUTH_STORAGE_KEY);
    if (!raw) continue;

    const data = safeParse(raw);
    if (data) return data;

    storage.removeItem(AUTH_STORAGE_KEY);
  }

  return null;
}

export function saveAuth(auth, remember) {
  if (typeof window === "undefined") return;

  clearAuth();
  const storage = remember ? window.localStorage : window.sessionStorage;
  storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

export function clearAuth() {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
}
