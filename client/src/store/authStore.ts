import { create } from 'zustand';
import { api } from '../api/client';
import type { User } from '../api/types';

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  devLoginEnabled: boolean;
  googleEnabled: boolean;
  loadConfig: () => Promise<void>;
  fetchMe: () => Promise<void>;
  devLogin: (email: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  initialized: false,
  devLoginEnabled: false,
  googleEnabled: false,

  loadConfig: async () => {
    try {
      const { data } = await api.get('/auth/config');
      set({ devLoginEnabled: data.devLoginEnabled, googleEnabled: data.googleEnabled });
    } catch {
      // config endpoint failing shouldn't block the rest of the app
    }
  },

  fetchMe: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get<User>('/auth/me');
      set({ user: data, loading: false, initialized: true });
    } catch {
      set({ user: null, loading: false, initialized: true });
    }
  },

  devLogin: async (email: string, name: string) => {
    const { data } = await api.post<User>('/auth/dev-login', { email, name });
    set({ user: data });
  },

  logout: async () => {
    await api.post('/auth/logout');
    set({ user: null });
  },
}));
