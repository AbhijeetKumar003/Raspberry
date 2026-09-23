import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_PREFIX } from '@/config';
import { registerUser, signIn } from '@/lib/authService';
import { readJSON, removeKey, writeJSON } from '@/lib/storage';
import { isSession } from '@/lib/validation';
import type { Session } from '@/types';
import { AuthContext, type AuthContextValue } from './authContext';

const SESSION_KEY = `${STORAGE_PREFIX}:session`;

const isSessionOrNull = (value: unknown): value is Session | null =>
  value === null || isSession(value);

/** "Remember me" sessions live in localStorage; otherwise they end with the browser tab. */
function loadSession(): Session | null {
  return (
    readJSON<Session | null>(SESSION_KEY, null, isSessionOrNull, 'local') ??
    readJSON<Session | null>(SESSION_KEY, null, isSessionOrNull, 'session')
  );
}

function persistSession(session: Session, remember: boolean): void {
  removeKey(SESSION_KEY, 'local');
  removeKey(SESSION_KEY, 'session');
  writeJSON(SESSION_KEY, session, remember ? 'local' : 'session');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Session | null>(loadSession);

  const login = useCallback<AuthContextValue['login']>(async (email, password, remember) => {
    const session = await signIn(email, password);
    persistSession(session, remember);
    setUser(session);
  }, []);

  const register = useCallback<AuthContextValue['register']>(
    async (name, email, password, confirmPassword, remember) => {
      const session = await registerUser(name, email, password, confirmPassword);
      persistSession(session, remember);
      setUser(session);
    },
    [],
  );

  const logout = useCallback(() => {
    removeKey(SESSION_KEY, 'local');
    removeKey(SESSION_KEY, 'session');
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
