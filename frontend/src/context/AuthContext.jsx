import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/client';

const STORAGE_KEY = 'skillconnect_auth';

const AuthContext = createContext(null);

function loadInitialSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user) {
      return parsed;
    }
  } catch {
  }
  return { token: null, user: null };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadInitialSession);

  function saveSession(authResponse) {
    const next = {
      token: authResponse.token,
      user: authResponse.user,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
    return next;
  }

  async function login(email, password) {
    const response = await authApi.login({ email, password });
    return saveSession(response);
  }

  async function register(fullName, email, password) {
    const response = await authApi.register({ fullName, email, password });
    return saveSession(response);
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setSession({ token: null, user: null });
  }

  const user = session.user;
  const value = {
    user,
    token: session.token,
    isAuthenticated: Boolean(session.token && user),
    isAdmin: user?.role === 'ADMIN',
    isStudent: user?.role === 'STUDENT',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
