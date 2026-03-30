import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('qw_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch('/me')
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('qw_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function login(token, u) {
    localStorage.setItem('qw_token', token);
    setUser(u);
  }

  function logout() {
    localStorage.removeItem('qw_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
