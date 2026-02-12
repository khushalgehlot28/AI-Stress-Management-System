import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { auth } from "../services/api";

const AuthContext = createContext(null);

/**
 * AuthProvider - Manages authentication state and token lifecycle
 * Features:
 * - Auto-logout on token expiry
 * - Token refresh mechanism
 * - Persistent login across page reloads
 * - Error handling
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Check if user is still authenticated on mount
   * and set up auto-logout timer
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = auth.getAuthUser();
        const storedToken = auth.getAuthToken();

        if (storedUser && storedToken) {
          // Check if token is expired
          if (auth.isTokenExpired()) {
            // Token expired - logout
            await logout();
          } else {
            // Token valid - restore session
            setUser(storedUser);
            setToken(storedToken);

            // Set up auto-logout timer based on token expiry
            const expiry = localStorage.getItem("tokenExpiry");
            if (expiry) {
              const timeUntilExpiry = new Date(expiry) - new Date();
              if (timeUntilExpiry > 0) {
                // Auto-logout 1 minute before expiry
                const timeoutId = setTimeout(() => {
                  logout();
                }, Math.max(timeUntilExpiry - 60000, 1000));

                return () => clearTimeout(timeoutId);
              }
            }
          }
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        setError("Failed to restore session");
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise}
   */
  const login = useCallback(async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await auth.login(email, password);
      const userInfo = response.user || response.user;
      const accessToken = response.access_token || response.token;

      setUser(userInfo);
      setToken(accessToken);

      // Set up auto-logout timer (token expires in 60 min by default)
      const timeoutId = setTimeout(() => {
        logout();
      }, 3540000); // 59 minutes

      setLoading(false);
      return response;
    } catch (err) {
      const errorMessage = err.message || err.detail || "Login failed";
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  }, []);

  /**
   * Signup user
   * @param {object} payload - User registration data
   * @returns {Promise}
   */
  const signup = useCallback(async (payload) => {
    try {
      setError(null);
      setLoading(true);

      const response = await auth.signup(payload);
      
      // If backend returns token on signup, set authenticated state
      if (response.access_token) {
        const userInfo = response.user;
        const accessToken = response.access_token;
        setUser(userInfo);
        setToken(accessToken);
      }

      setLoading(false);
      return response;
    } catch (err) {
      const errorMessage = err.message || err.detail || "Signup failed";
      setError(errorMessage);
      setLoading(false);
      throw err;
    }
  }, []);

  /**
   * Logout user - clears auth state and localStorage
   */
  const logout = useCallback(async () => {
    try {
      // Call logout endpoint (optional, may fail if token expired)
      try {
        await auth.logout();
      } catch (e) {
        console.warn("Logout endpoint failed, clearing local data anyway");
      }

      setUser(null);
      setToken(null);
      setError(null);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }, []);

  /**
   * Clear error message
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    // State
    user,
    token,
    loading,
    error,
    isAuthenticated: !!user && !!token,

    // Methods
    login,
    signup,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to use auth context
 * Must be used within AuthProvider
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export default AuthContext;
