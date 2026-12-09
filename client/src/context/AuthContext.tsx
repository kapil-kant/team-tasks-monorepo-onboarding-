import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMe, login as loginRequest, register as registerRequest } from '../api/auth';
import { AuthResult, User } from '../types';
import { clearToken, getToken, setToken } from './tokenStore';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(getToken() !== null);

  useEffect(() => {
    if (!getToken()) {
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const finishLogin = useCallback((result: AuthResult) => {
    setToken(result.token);
    setUser(result.user);
  }, []);

  const login = useCallback(async (email: string, password: string) => finishLogin(await loginRequest(email, password)), [finishLogin]);

  const register = useCallback(
    async (email: string, name: string, password: string) => finishLogin(await registerRequest(email, name, password)),
    [finishLogin],
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
