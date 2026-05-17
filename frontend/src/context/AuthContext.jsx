import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { auth } from "../services/api";
import * as mockAuth from "../services/api/auth";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

const userStorageKey = "authUser";

function loadStoredUser() {
  const raw = localStorage.getItem(userStorageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function storeUser(user) {
  if (!user) {
    localStorage.removeItem(userStorageKey);
    return;
  }
  localStorage.setItem(userStorageKey, JSON.stringify(user));
}

export function AuthProvider({ children }) {
  const mock = import.meta.env.VITE_MOCK === "true";
  const navigate = useNavigate();


  const [user, setUser] = useState(loadStoredUser());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isAuthenticated = !!user;

  const clearError = useCallback(() => setError(null), []);

  const login = useCallback(
    async (email, password) => {
      if (mock) {
        setUser({ id: "mock-doctor", name: "Mock Doctor", role: "doctor" });
        setLoading(false);
        return { ok: true, user: { role: "doctor" } };
      }

      setLoading(true);
      setError(null);
      const nextUser = res?.user || res?.data?.user || res?.profile || loadStoredUser();
      setUser(nextUser || null);
      storeUser(nextUser || null);

      if (nextUser?.role === "doctor") {
        navigate("/doctor-dashboard", { replace: true });
      }

      setLoading(false);
      return res;
    },
    [navigate, mock]
  );

  const signup = useCallback(
    async (payload) => {
      setLoading(true);
      setError(null);
      const res = mock ? await mockAuth.signup(payload) : await auth.signup(payload);
      const nextUser = res?.user || res?.data?.user || res?.profile || loadStoredUser();
      setUser(nextUser || null);
      storeUser(nextUser || null);

      if (nextUser?.role === "doctor") {
        navigate("/doctor-dashboard", { replace: true });
      }

      setLoading(false);
      return res;
    },
    [navigate, mock]
  );

  const doctorLogin = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);
      const res = mock ? await mockAuth.doctorLogin(email, password) : await auth.doctorLogin(email, password);
      const nextUser = res?.user || res?.data?.user || res?.profile || loadStoredUser();
      setUser(nextUser || null);
      storeUser(nextUser || null);
      navigate("/doctor-dashboard", { replace: true });
      setLoading(false);
      return res;
    },
    [navigate, mock]
  );

  const doctorSignup = useCallback(
    async (payload) => {
      setLoading(true);
      setError(null);
      const res = mock ? await mockAuth.doctorSignup(payload) : await auth.doctorSignup(payload);
      const nextUser = res?.user || res?.data?.user || res?.profile || loadStoredUser();
      setUser(nextUser || null);
      storeUser(nextUser || null);
      navigate("/doctor-dashboard", { replace: true });
      setLoading(false);
      return res;
    },
    [navigate, mock]
  );

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (import.meta.env.VITE_MOCK === "true") {
        await mockAuth.logout?.();
      } else {
        await auth.logout();
      }

    } finally {
      setUser(null);
      storeUser(null);
      setLoading(false);
      if (navigate) navigate("/login", { replace: true });
    }
  }, [navigate, mock]);


  // On mount: try refresh token → auto-login if valid
  useEffect(() => {
    if (import.meta.env.VITE_MOCK === "true") {
      setUser({
        id: "mock-user",
        name: "Mock User",
        role: "patient",
      });
      setLoading(false);
      return;
    }

    let mounted = true;



    const init = async () => {
      try {
        setLoading(true);
        setError(null);

        // Attempt refresh (server validates refreshToken via httpOnly cookie or stored refreshToken)
        // If refresh succeeds, api layer updates in-memory accessToken and may also update stored user.
        await auth.refresh();

        if (!mounted) return;
        const restored = loadStoredUser();
        setUser(restored);

        if (restored?.role === "doctor") {
          navigate("/doctor-dashboard", { replace: true });
        }
      } catch {
        if (!mounted) return;
        setUser(null);
        storeUser(null);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };

    init();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    signup,
    doctorLogin,
    doctorSignup,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export default AuthContext;

