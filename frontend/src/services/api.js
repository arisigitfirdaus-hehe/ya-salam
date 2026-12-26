import axios from "axios";

export const API_BASE_URL = "http://localhost:8000/api";
export const STORAGE_BASE_URL = "http://localhost:8000/storage";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

export default api;
