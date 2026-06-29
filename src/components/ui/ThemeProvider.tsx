'use client';

import { useThemeStore } from '@/store/theme.store';
import { useAuthStore } from '@/store/auth.store';
import { useEffect, useState } from 'react';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const { theme } = useThemeStore();
    const initializeAuth = useAuthStore((state) => state.initialize);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        initializeAuth();
    }, [initializeAuth]);

    useEffect(() => {
        if (mounted) {
            const html = document.documentElement;
            if (theme === 'dark') {
                html.classList.add('dark');
            } else {
                html.classList.remove('dark');
            }
        }
    }, [theme, mounted]);

    // Avoid flash of unstyled content
    if (!mounted) {
        return <div style={{ visibility: 'hidden' }}>{children}</div>;
    }

    return <>{children}</>;
}
