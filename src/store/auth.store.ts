import { create } from 'zustand';

import { authApi, type AuthUser } from '@/lib/auth.api';

export type { AuthUser };

type SessionStatus = 'idle' | 'loading' | 'authenticated' | 'guest';

interface AuthState {
    user: AuthUser | null;
    isAuthenticated: boolean;
    /** idle until the session cookie has been checked once. */
    status: SessionStatus;
    login: (user: AuthUser) => void;
    logout: () => Promise<void>;
    setUser: (user: AuthUser) => void;
    /** Ask the API who this browser is. The session cookie answers, not localStorage. */
    bootstrap: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isAuthenticated: false,
    status: 'idle',

    login: (user) => set({ user, isAuthenticated: true, status: 'authenticated' }),

    logout: async () => {
        try {
            // End the server session; a failed call must not keep the user signed in.
            await authApi.logout();
        } catch {
            /* ignore: the local session is cleared below regardless */
        }
        set({ user: null, isAuthenticated: false, status: 'guest' });
    },

    setUser: (user) => set({ user }),

    bootstrap: async () => {
        if (get().status !== 'idle') return;
        set({ status: 'loading' });
        try {
            const user = await authApi.getProfile({ silent: true });
            set({ user, isAuthenticated: true, status: 'authenticated' });
        } catch {
            set({ user: null, isAuthenticated: false, status: 'guest' });
        }
    },
}));
