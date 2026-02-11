import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../lib/api';

const TOKEN_KEY = '@testdb/auth_token';

type User = { userId: string; email: string; name: string };

type AuthContextType = {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, dateOfBirth: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistToken = useCallback(async (t: string | null) => {
    if (t) await AsyncStorage.setItem(TOKEN_KEY, t);
    else await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(t);
  }, []);

  const refreshUser = useCallback(async () => {
    const t = await AsyncStorage.getItem(TOKEN_KEY);
    if (!t) {
      setUser(null);
      return;
    }
    try {
      const me = await api.me(t);
      setUser({ userId: me.userId, email: me.email, name: me.name });
      setToken(t);
    } catch {
      await AsyncStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem(TOKEN_KEY);
      if (!t) {
        setIsLoading(false);
        return;
      }
      setToken(t);
      try {
        const me = await api.me(t);
        setUser({ userId: me.userId, email: me.email, name: me.name });
      } catch {
        await AsyncStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
      setIsLoading(false);
    })();
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login(email.trim(), password);
      await persistToken(res.token);
      setUser({ userId: res.userId, email: res.email, name: res.name });
    },
    [persistToken]
  );

  const register = useCallback(
    async (email: string, password: string, name: string, dateOfBirth: string) => {
      const res = await api.register(email.trim(), password, name.trim(), dateOfBirth);
      await persistToken(res.token);
      setUser({ userId: res.userId, email: res.email, name: res.name });
    },
    [persistToken]
  );

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, isLoading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
