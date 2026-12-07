import { create } from 'zustand';

import { authApi, type AuthUser } from '@/lib/auth.api';

export type { AuthUser };

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (token: string, user: AuthUser) => void;
    logout: () => Promise<void>;
    setUser: (user: AuthUser) => void;
    /** Re-read the session from localStorage (e.g. after another tab signed out). */
    syncFromStorage: () => void;
}

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

function readStoredSession(): { token: string | null; user: AuthUser | null } {
    if (typeof window === 'undefined') return { token: null, user: null };

    const token = window.localStorage.getItem(TOKEN_KEY);
    const rawUser = window.localStorage.getItem(USER_KEY);
    if (!token || !rawUser) return { token: null, user: null };

    try {
        const parsed: unknown = JSON.parse(rawUser);
        if (typeof parsed !== 'object' || parsed === null) throw new Error('stored user is not an object');
        return { token, user: parsed as AuthUser };
    } catch {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(USER_KEY);
        return { token: null, user: null };
    }
}

function writeUser(user: AuthUser | null): void {
    if (typeof window === 'undefined') return;
    if (user) {
        window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
        window.localStorage.removeItem(USER_KEY);
    }
}

const initialSession = readStoredSession();

export const useAuthStore = create<AuthState>((set, get) => ({
    user: initialSession.user,
    token: initialSession.token,
    isAuthenticated: Boolean(initialSession.token),

    login: (token, user) => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(TOKEN_KEY, token);
        }
        writeUser(user);
        set({ token, user, isAuthenticated: true });
    },

    logout: async () => {
        const token = get().token;
        if (token) {
            // Revoke the token server-side; a failed call must not keep the user signed in.
            try {
                await authApi.logout();
            } catch {
                /* ignore: the local session is cleared below regardless */
            }
        }
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(TOKEN_KEY);
        }
        writeUser(null);
        set({ token: null, user: null, isAuthenticated: false });
    },

    setUser: (user) => {
        writeUser(user);
        set({ user });
    },

    syncFromStorage: () => {
        const session = readStoredSession();
        set({ token: session.token, user: session.user, isAuthenticated: Boolean(session.token) });
    },
}));
