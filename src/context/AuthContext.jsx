import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { http, setSession, clearSession, getRefreshToken, setAuthFailHandler } from '../../api/http';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'authed' | 'guest'

  const endSession = useCallback(() => {
    clearSession();
    setUser(null);
    setStatus('guest');
  }, []);

  const startSession = useCallback((data) => {
    setSession(data);
    setUser(data.user);
    setStatus('authed');
    return data.user;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setAuthFailHandler(endSession);
    (async () => {
      if (!getRefreshToken()) { setStatus('guest'); return; }
      try {
        const { user: me } = await http.get('/auth/me');
        if (!cancelled) { setUser(me); setStatus('authed'); }
      } catch {
        if (!cancelled) endSession();
      }
    })();

    const onStorage = (e) => { if (e.key === 'refresh_token' && !e.newValue) endSession(); };
    window.addEventListener('storage', onStorage);
    return () => { cancelled = true; window.removeEventListener('storage', onStorage); };
  }, [endSession]);

  const login = useCallback(
    async (credentials) => startSession(await http.post('/auth/login', credentials, { auth: false })),
    [startSession]
  );
  const register = useCallback(
    async (data) => startSession(await http.post('/auth/register', data, { auth: false })),
    [startSession]
  );
  const logout = useCallback(async () => {
    try { await http.post('/auth/logout', { refreshToken: getRefreshToken() }, { auth: false }); }
    catch { }
    endSession();
  }, [endSession]);

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
