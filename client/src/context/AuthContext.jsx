import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('sf_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  /* Verify stored token on first mount */
  useEffect(() => {
    const token = localStorage.getItem('sf_token');
    if (token) {
      authAPI.me()
        .then((r) => setUser(r.data))
        .catch(() => { localStorage.removeItem('sf_token'); localStorage.removeItem('sf_user'); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('sf_token', data.token);
    localStorage.setItem('sf_user',  JSON.stringify(data));
    setUser(data);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await authAPI.register(payload);
    localStorage.setItem('sf_token', data.token);
    localStorage.setItem('sf_user',  JSON.stringify(data));
    setUser(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sf_token');
    localStorage.removeItem('sf_user');
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const { data } = await authAPI.update(payload);
    const updated = { ...user, ...data };
    localStorage.setItem('sf_user', JSON.stringify(updated));
    setUser(updated);
    return updated;
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
