import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
    id: number;
    name: string;
    email: string;
    current_level?: number;
    streak?: number;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (user: User, token: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,

            login: (user, token) => {
                localStorage.setItem("token", token); // Sync manually for API interceptor speed
                set({ user, token, isAuthenticated: true });
            },

            logout: () => {
                localStorage.removeItem("token");
                set({ user: null, token: null, isAuthenticated: false });
            },
        }),
        {
            name: "auth-storage", // name of the item in the storage (must be unique)
            partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
        }
    )
);
