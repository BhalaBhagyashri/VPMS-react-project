import React, { createContext, useContext, useEffect, useState } from 'react';
import { ROLES } from '../data/mockData.js';
import { api } from '../client.js';

const AuthContext = createContext(null);

// API user -> the shape the existing screens expect ({ roleKey, name, email, role })
const toUser = (u) => ({ ...u, role: ROLES[u.roleKey] });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('vpms_token'));

  // Restore the session after a page refresh
  useEffect(() => {
    if (!localStorage.getItem('vpms_token')) return;
    api('/auth/me')
      .then((d) => setUser(toUser(d.user)))
      .catch(() => localStorage.removeItem('vpms_token'))
      .finally(() => setLoading(false));
  }, []);

  // Called by Login.jsx after /auth/verify-otp succeeds
  const login = (token, apiUser) => {
    localStorage.setItem('vpms_token', token);
    setUser(toUser(apiUser));
  };

  const logout = () => {
    localStorage.removeItem('vpms_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
