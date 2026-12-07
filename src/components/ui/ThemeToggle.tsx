'use client';

import { useThemeStore } from '@/store/theme.store';
import { useIsClient } from '@/lib/useIsClient';

export default function ThemeToggle() {
    const theme = useThemeStore((state) => state.theme);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);
    const isClient = useIsClient();

    // The stored theme is only known in the browser, so keep the server and
    // first client render identical.
    if (!isClient) return <div className="h-11 w-11" />;

    return (
        <button
            onClick={toggleTheme}
            className="btn btn-secondary h-11 w-11 shrink-0 rounded-full p-0 text-ink-2 hover:text-ink"
            aria-label="تبديل الوضع الليلي"
            title={theme === 'light' ? 'الوضع الليلي' : 'الوضع النهاري'}
        >
            {theme === 'light' ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
            ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            )}
        </button>
    );
}
