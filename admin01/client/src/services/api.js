import axios from "axios";

// Base API URL (from Vite env or fallback to localhost)
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Create an Axios instance
const API = axios.create({
  baseURL: API_URL,
});

// Add interceptor to include token in headers
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;