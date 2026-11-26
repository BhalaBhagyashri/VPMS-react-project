import React, { createContext, useContext, useState } from 'react';
import { ROLES } from '../data/mockData.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { roleKey, name, email }

  const login = (roleKey, name) => {
    const role = ROLES[roleKey];
    setUser({
      roleKey,
      name: name || role.sampleUser,
      email: `${(name || role.sampleUser).toLowerCase().replace(/\s+/g, '.')}@mazagondock.in`,
      role,
    });
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
