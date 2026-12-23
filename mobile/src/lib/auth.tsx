import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { apiSend, configureApi } from '@/lib/api';
import { deleteSecret, readSecret, saveSecret } from '@/lib/storage';

export type AuthUser = {
  id: string;
  full_name: string;
  email: string;
  roles: string[];
  portal: string;
  student_id?: string | null;
  is_demo?: boolean;
};

type AuthState = {
  ready: boolean;
  token: string | null;
  user: AuthUser | null;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const TOKEN_KEY = 'spit.access';
const USER_KEY = 'spit.user';

const AuthContext = createContext<AuthState | null>(null);

let currentToken: string | null = null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    configureApi({
      readToken: () => currentToken,
      onUnauthorized: () => {
        currentToken = null;
        setToken(null);
        setUser(null);
        void deleteSecret(TOKEN_KEY);
        void deleteSecret(USER_KEY);
      },
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [storedToken, storedUser] = await Promise.all([readSecret(TOKEN_KEY), readSecret(USER_KEY)]);
      if (cancelled) return;
      if (storedToken && storedUser) {
        currentToken = storedToken;
        setToken(storedToken);
        setUser(JSON.parse(storedUser) as AuthUser);
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      ready,
      token,
      user,
      login: async (identifier, password) => {
        const data = await apiSend<{ access_token: string; user: AuthUser }>('/api/v1/auth/student/login', 'POST', {
          identifier,
          password,
        });
        currentToken = data.access_token;
        setToken(data.access_token);
        setUser(data.user);
        await saveSecret(TOKEN_KEY, data.access_token);
        await saveSecret(USER_KEY, JSON.stringify(data.user));
      },
      logout: async () => {
        currentToken = null;
        setToken(null);
        setUser(null);
        await deleteSecret(TOKEN_KEY);
        await deleteSecret(USER_KEY);
      },
    }),
    [ready, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider missing');
  return ctx;
}
