import axios from "axios";
import { getStoredAuth } from "../utils/auth";

const API_HOST =
  typeof window !== "undefined" && window.location?.hostname
    ? window.location.hostname
    : "localhost";

export const API_BASE_URL = import.meta.env.VITE_API_URL || `http://${API_HOST}:8000/api`;
export const STORAGE_BASE_URL = import.meta.env.VITE_STORAGE_URL || `http://${API_HOST}:8000/storage`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Sertakan Bearer token ke setiap request agar endpoint yg dilindungi staff.token (termasuk /api/menus) dapat diakses dari halaman Beranda (pelanggan).
api.interceptors.request.use((config) => {
  const auth = getStoredAuth();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

export default api;
