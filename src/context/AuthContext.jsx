import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { session, setUnauthorizedHandler } from '../api/client.js';
import * as api from '../api/admin.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.get()?.user ?? null);

  const signOut = useCallback(() => {
    session.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(signOut);
  }, [signOut]);

  const signIn = useCallback(async (credentials) => {
    const data = await api.login(credentials);
    session.set({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken });
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    signOut();
  }, [signOut]);

  // Dipanggil setelah profil diubah agar nama/foto di topbar ikut berubah.
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      const current = session.get();
      if (current) session.set({ ...current, user: next });
      return next;
    });
  }, []);

  const value = useMemo(() => ({ user, signIn, logout, updateUser }), [user, signIn, logout, updateUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
