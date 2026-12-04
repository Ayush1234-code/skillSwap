import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, login as loginRequest, signup as signupRequest } from '../lib/api.js';
import { clearAuth, getAuthToken, getAuthUser, setAuthToken, setAuthUser } from '../utils/auth.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getAuthUser());
  const [token, setToken] = useState(() => getAuthToken());
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()));

  // Restore / validate the session after a page refresh.
  useEffect(() => {
    if (!token) return undefined;
    let active = true;

    fetchMe()
      .then((me) => {
        if (!active) return;
        setUser(me);
        setAuthUser(me);
      })
      .catch(() => {
        if (!active) return;
        clearAuth();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const applyAuth = useCallback((data) => {
    setToken(data.token);
    setUser(data.user);
    setAuthToken(data.token);
    setAuthUser(data.user);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginRequest(credentials);
      applyAuth(data);
      return data.user;
    },
    [applyAuth]
  );

  const signup = useCallback(
    async (payload) => {
      const data = await signupRequest(payload);
      applyAuth(data);
      return data.user;
    },
    [applyAuth]
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, isAuthenticated: Boolean(token), login, signup, logout }),
    [user, token, loading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}