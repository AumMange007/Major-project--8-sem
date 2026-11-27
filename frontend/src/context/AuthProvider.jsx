import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminLoginRequest,
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../features/auth/authApi.js';
import { api } from '../services/api.js';
import { AuthContext } from './AuthContext.js';

/**
 * Holds the signed-in user. Because the session is an HTTP-only cookie, the only
 * way to know who is logged in after a refresh is to ask the server (GET /auth/me).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  const markSignedIn = useCallback((nextUser) => {
    setUser(nextUser);
    setStatus('authenticated');
    return nextUser;
  }, []);

  const markSignedOut = useCallback(() => {
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  // Restores the session on first load and on "Try again" after a network failure.
  const checkSession = useCallback(async () => {
    setStatus('loading');
    try {
      markSignedIn(await fetchCurrentUser());
    } catch (error) {
      if (error.response?.status === 401) markSignedOut();
      else {
        setUser(null);
        setStatus('error'); // server unreachable: do NOT pretend the user is logged out
      }
    }
  }, [markSignedIn, markSignedOut]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // If the session expires while the app is open, any 401 on a non-auth call signs the user out in the UI.
  useEffect(() => {
    const id = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const url = error.config?.url ?? '';
        if (error.response?.status === 401 && !url.startsWith('/auth/')) markSignedOut();
        return Promise.reject(error);
      },
    );
    return () => api.interceptors.response.eject(id);
  }, [markSignedOut]);

  const register = useCallback(async (formData) => markSignedIn(await registerRequest(formData)), [markSignedIn]);
  const login = useCallback(async (credentials) => markSignedIn(await loginRequest(credentials)), [markSignedIn]);
  const adminLogin = useCallback(
    async (credentials) => markSignedIn(await adminLoginRequest(credentials)),
    [markSignedIn],
  );
  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      markSignedOut(); // even if the request fails, leave the UI in a signed-out state
    }
  }, [markSignedOut]);

  const value = useMemo(
    () => ({ user, status, register, login, adminLogin, logout, checkSession }),
    [user, status, register, login, adminLogin, logout, checkSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
