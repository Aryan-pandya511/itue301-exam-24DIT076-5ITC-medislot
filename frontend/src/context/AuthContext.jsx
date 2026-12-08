import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('medislot_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token'));

  function saveSession(savedToken, savedUser) {
    localStorage.setItem('medislot_token', savedToken);
    localStorage.setItem('medislot_user', JSON.stringify(savedUser));
    setToken(savedToken);
    setUser(savedUser);
  }

  const logout = useCallback(() => {
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_user');
    setToken(null);
    setUser(null);
  }, []);

  async function login(credentials) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    saveSession(data.token, data.user);
    return data.user;
  }

  async function register(details) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details)
    });
    saveSession(data.token, data.user);
    return data.user;
  }

  const value = useMemo(
    () => ({ user, token, login, register, logout, isAuthenticated: Boolean(token && user) }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
