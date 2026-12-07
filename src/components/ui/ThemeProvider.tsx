'use client';

import { useEffect } from 'react';

import { useThemeStore } from '@/store/theme.store';

/**
 * Applies the persisted theme to <html>. The first paint is handled by the
 * inline script in the root layout, so children never render behind a hidden
 * wrapper and the theme does not flash.
 */
export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        root.style.colorScheme = theme;
    }, [theme]);

    return <>{children}</>;
}
