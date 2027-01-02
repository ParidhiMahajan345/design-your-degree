import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("nc_token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("nc_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user: freshUser } = await api.me(token);
        if (!cancelled) setUser(freshUser);
      } catch {
        if (!cancelled) {
          setToken(null);
          setUser(null);
          localStorage.removeItem("nc_token");
          localStorage.removeItem("nc_user");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    checkSession();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem("nc_token", nextToken);
    localStorage.setItem("nc_user", JSON.stringify(nextUser));
  }

  async function login(email, password) {
    const { token: t, user: u } = await api.login(email, password);
    persist(t, u);
    return u;
  }

  async function register(name, email, password) {
    const { token: t, user: u } = await api.register(name, email, password);
    persist(t, u);
    return u;
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("nc_token");
    localStorage.removeItem("nc_user");
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
