import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token if present
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Simple response/error handling
client.interceptors.response.use(
  (res) => res,
  (error) => {
    // Normalize error
    const payload = error.response ? error.response.data : { message: error.message };
    return Promise.reject(payload);
  }
);

export default client;
