import { createContext, useContext, useEffect, useState } from 'react';
import { request, readSession, writeSession } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    const expire = () => setSession(null);
    window.addEventListener('ipc-session-expired', expire);
    return () => window.removeEventListener('ipc-session-expired', expire);
  }, []);

  const login = async (identifier, password) => {
    const result = await request('/auth/login', 'POST', { identifier, password });
    writeSession(result);
    setSession(result);
    return result.user;
  };

  const logout = async () => {
    const current = readSession();
    try {
      if (current) await request('/auth/logout', 'POST', { refreshToken: current.refreshToken });
    } finally {
      writeSession(null);
      setSession(null);
    }
  };

  const updateUser = (user) => {
    setSession((current) => {
      if (!current) return current;
      const next = { ...current, user };
      writeSession(next);
      return next;
    });
  };

  return <AuthContext.Provider value={{ session, user: session?.user, login, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}