import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { api } from '../lib/api';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'ADMIN' | 'GARAGE_OWNER' | 'GARAGE_STAFF' | 'CUSTOMER';
  phone?: string;
  preferred_language?: string;
  garage_id?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    role?: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('vsp_token');
    if (token) {
      api
        .getMe()
        .then(({ user }) => setUser(user))
        .catch(() => {
          localStorage.removeItem('vsp_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user } = await api.login(email, password);
    localStorage.setItem('vsp_token', token);
    setUser(user);
  }, []);

  const register = useCallback(
    async (data: {
      email: string;
      password: string;
      full_name: string;
      phone?: string;
      role?: string;
    }) => {
      const { token, user } = await api.register(data);
      localStorage.setItem('vsp_token', token);
      setUser(user);
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem('vsp_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
