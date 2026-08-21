import { createContext, useContext, useEffect, useState } from 'react';
import { apiGet, apiPost } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet('/auth/me').then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await apiPost('/auth/login', credentials);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await apiPost('/auth/register', payload);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await apiPost('/auth/logout');
    setUser(null);
  };

  const refresh = async () => {
    const u = await apiGet('/auth/me');
    setUser(u);
    return u;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth outside provider');
  return ctx;
}
