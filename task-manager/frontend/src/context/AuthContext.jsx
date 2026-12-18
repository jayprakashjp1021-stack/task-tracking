import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setToken, setUnauthorizedHandler } from '../api.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const notify = useToast();
  const [user, setUser] = useState(null);

  const start = (data) => { setToken(data.token); setUser(data.user); };
  const login = useCallback(async (creds) => start(await api.login(creds)), []);
  const signup = useCallback(async (info) => start(await api.signup(info)), []);
  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  // If any request returns 401 (e.g. expired token), drop the session; route guard redirects.
  useEffect(() => {
    setUnauthorizedHandler((msg) => { logout(); notify(msg || 'Session expired, please log in again'); });
  }, [logout, notify]);

  const value = useMemo(() => ({ user, login, signup, logout }), [user, login, signup, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
