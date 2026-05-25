import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authApi } from "@/api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const { user: me } = await authApi.me();
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const cfg = await authApi.config();
        setGoogleEnabled(cfg.googleEnabled);
      } catch {
        setGoogleEnabled(false);
      }
      await refreshUser();
      setIsLoading(false);
    })();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { user: loggedIn } = await authApi.login({ email, password });
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (name, email, password) => {
    const { user: registered } = await authApi.register({ name, email, password });
    setUser(registered);
    return registered;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    googleEnabled,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
