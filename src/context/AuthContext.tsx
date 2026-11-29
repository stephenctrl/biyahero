import React, { createContext, useCallback, useContext, useState } from 'react';

export interface AuthUser {
  userId: string;
  username: string;
}

export type AuthModalMode = 'login' | 'register';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isGuest: boolean;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  signIn: (
    username: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (
    username: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Keep session token strictly in React memory (never persisted in localStorage)
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');

  const openAuthModal = useCallback((mode: AuthModalMode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const authenticate = useCallback(
    async (
      endpoint: '/api/auth/login' | '/api/auth/register',
      username: string,
      password: string
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: AuthUser;
          error?: string;
        };

        if (!res.ok || !data.token || !data.user) {
          return {
            ok: false,
            error: data.error || 'Authentication failed. Please try again.',
          };
        }

        setToken(data.token);
        setUser(data.user);
        setIsAuthModalOpen(false);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: 'Unable to reach the authentication server right now.',
        };
      }
    },
    []
  );

  const signIn = useCallback(
    (username: string, password: string) =>
      authenticate('/api/auth/login', username, password),
    [authenticate]
  );

  const register = useCallback(
    (username: string, password: string) =>
      authenticate('/api/auth/register', username, password),
    [authenticate]
  );

  const signOut = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isGuest: user === null,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        signIn,
        register,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
