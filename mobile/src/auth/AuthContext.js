import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { send } from '../api/client';

const SESSION_KEY = 'ipc-sales-session';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const saved = await SecureStore.getItemAsync(SESSION_KEY);
        if (saved) {
          let restored;
          try {
            restored = JSON.parse(saved);
          } catch {
            await SecureStore.deleteItemAsync(SESSION_KEY);
          }
          if (restored && typeof restored.accessToken === 'string' && typeof restored.refreshToken === 'string') {
            if (active) setSession(restored);
          } else {
            await SecureStore.deleteItemAsync(SESSION_KEY);
          }
        }
      } catch (error) {
        if (active) setStorageError(error.message || 'Secure storage is unavailable.');
      } finally {
        if (active) setReady(true);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  const saveSession = useCallback(async (nextSession) => {
    if (nextSession) await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(nextSession));
    else await SecureStore.deleteItemAsync(SESSION_KEY);
    setSession(nextSession);
    setStorageError('');
  }, []);

  const apiRequest = useCallback(async (path, options = {}) => {
    try {
      return await send(path, options, session?.accessToken);
    } catch (error) {
      if (error.status !== 401 || !session?.refreshToken || path === '/auth/refresh-token') throw error;
      let refreshed;
      try {
        refreshed = await send('/auth/refresh-token', {
          method: 'POST',
          body: { refreshToken: session.refreshToken },
        });
      } catch (refreshError) {
        await saveSession(null);
        throw refreshError;
      }
      await saveSession(refreshed);
      return send(path, options, refreshed.accessToken);
    }
  }, [session, saveSession]);

  const login = useCallback(async (identifier, password) => {
    const nextSession = await send('/auth/login', {
      method: 'POST',
      body: { identifier, password },
    });
    await saveSession(nextSession);
    return nextSession.user;
  }, [saveSession]);

  const logout = useCallback(async () => {
    try {
      if (session) await apiRequest('/auth/logout', { method: 'POST', body: {} });
    } finally {
      await saveSession(null);
    }
  }, [session, apiRequest, saveSession]);

  const updateUser = useCallback(async (user) => {
    if (session) {
      const nextSession = { ...session, user };
      await saveSession(nextSession);
    }
  }, [session, saveSession]);

  const value = useMemo(() => ({
    session,
    ready,
    storageError,
    apiRequest,
    login,
    logout,
    updateUser,
  }), [session, ready, storageError, apiRequest, login, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
