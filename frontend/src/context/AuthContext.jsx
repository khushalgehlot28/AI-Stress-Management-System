import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = auth.getAuthUser();
    setUser(u);
    setLoading(false);
  }, []);

  async function login(email, password) {
    const res = await auth.login(email, password);
    setUser(res.user);
    return res;
  }

  async function signup(payload) {
    const res = await auth.signup(payload);
    setUser(res.user);
    return res;
  }

  async function logout() {
    await auth.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export default AuthContext;
