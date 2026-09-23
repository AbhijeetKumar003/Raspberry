import { createContext, useContext } from 'react';
import type { Session } from '@/types';

export interface AuthContextValue {
  user: Session | null;
  /** Rejects with an `AuthError` (safe to show to the user) when credentials are invalid. */
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  /** Rejects with an `AuthError` (safe to show to the user), e.g. if the email is already taken. */
  register: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    remember: boolean,
  ) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within <AuthProvider>');
  return value;
}
