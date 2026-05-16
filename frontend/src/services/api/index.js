import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 second timeout
});

// Request interceptor - attach auth token and add logging
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Log requests in development
  if (import.meta.env.DEV) {
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
  }
  
  return config;
});

// Response interceptor - handle responses and errors consistently
client.interceptors.response.use(
  (response) => {
    // Log successful responses in development
    if (import.meta.env.DEV) {
      console.log(`[API] Response ${response.status}:`, response.data);
    }
    return response;
  },
  (error) => {
    // Handle different types of errors
    let errorPayload = {
      success: false,
      message: "An unexpected error occurred",
      status_code: 500,
      details: null,
    };

    if (error.response) {
      // Server responded with non-2xx status
      const data = error.response.data;
      errorPayload = {
        success: false,
        message: data.message || error.response.statusText || "Error",
        status_code: error.response.status,
        error_code: data.error_code || null,
        details: data.details || null,
      };

      // Handle 401 unauthorized - redirect to login
      if (error.response.status === 401) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUser");
        window.location.href = "/login";
      }

      // Handle 403 forbidden
      if (error.response.status === 403) {
        errorPayload.message = "You don't have permission to access this resource";
      }

      // Handle 404 not found
      if (error.response.status === 404) {
        errorPayload.message = "Resource not found";
      }

      // Handle 429 rate limit
      if (error.response.status === 429) {
        errorPayload.message = "Too many requests. Please try again later.";
      }

      // Handle 500+ server errors
      if (error.response.status >= 500) {
        errorPayload.message = "Server error. Please try again later.";
      }
    } else if (error.request) {
      // Request made but no response received
      errorPayload.message = "No response from server. Please check your connection.";
      errorPayload.status_code = 0;
    } else if (error.code === "ECONNABORTED") {
      // Request timeout
      errorPayload.message = "Request timeout. Please try again.";
      errorPayload.status_code = 408;
    } else {
      // Something else happened
      errorPayload.message = error.message || "An unexpected error occurred";
    }

    if (import.meta.env.DEV) {
      console.error("[API] Error:", errorPayload);
    }

    return Promise.reject(errorPayload);
  }
);

/**
 * Handle API errors consistently across the app
 * @param {object} error - Error object from API call
 * @returns {string} User-friendly error message
 */
export function getErrorMessage(error) {
  if (typeof error === "string") return error;
  if (error && error.message) return error.message;
  if (error && error.detail) return error.detail;
  return "An unexpected error occurred";
}

/**
 * Check if response is successful
 * @param {object} response - API response
 * @returns {boolean} True if successful
 */
export function isSuccessResponse(response) {
  return response && response.success !== false;
}

export default client;
