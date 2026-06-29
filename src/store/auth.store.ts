import { create } from 'zustand';

interface User {
    id: number;
    name: string;
    email: string;
    // Add other user fields as needed
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
    setUser: (user: User) => void;
    initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,

    login: (token, user) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        set({ token, user, isAuthenticated: true });
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({ token: null, user: null, isAuthenticated: false });
    },

    setUser: (user) => {
        localStorage.setItem('user', JSON.stringify(user));
        set({ user });
    },

    initialize: () => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if (token && userStr) {
                try {
                    const user = JSON.parse(userStr);
                    set({ token, user, isAuthenticated: true });
                } catch (e) {
                    console.error("Failed to parse user from local storage used in auth store initialization", e);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    set({ token: null, user: null, isAuthenticated: false });
                }
            }
        }
    },
}));
