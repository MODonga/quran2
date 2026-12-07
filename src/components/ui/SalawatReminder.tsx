'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const SHOW_EVERY_MS = 60_000;
const VISIBLE_MS = 10_000;
const DISMISSED_KEY = 'salawat-reminder-dismissed';

export default function SalawatReminder() {
    const [isVisible, setIsVisible] = useState(false);
    const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const dismiss = useCallback(() => {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = null;
        setIsVisible(false);
    }, []);

    useEffect(() => {
        // A dismissal lasts for the rest of the browsing session.
        if (typeof window !== 'undefined' && window.sessionStorage.getItem(DISMISSED_KEY) === '1') return;

        const interval = setInterval(() => {
            setIsVisible(true);
            if (hideTimer.current) clearTimeout(hideTimer.current);
            hideTimer.current = setTimeout(() => setIsVisible(false), VISIBLE_MS);
        }, SHOW_EVERY_MS);

        return () => {
            clearInterval(interval);
            if (hideTimer.current) clearTimeout(hideTimer.current);
        };
    }, []);

    const dismissForever = () => {
        if (typeof window !== 'undefined') window.sessionStorage.setItem(DISMISSED_KEY, '1');
        dismiss();
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[9999] animate-in slide-in-from-right-full duration-500 ease-out rtl:slide-in-from-left-full">
            <div
                onClick={dismiss}
                className="relative flex items-center gap-4 bg-white dark:bg-gray-800 border-2 border-primary/20 p-4 pr-6 pl-10 rounded-2xl shadow-xl cursor-pointer hover:border-primary/40 transition-all active:scale-95 group"
            >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl">
                    ﷺ
                </div>

                <div className="flex flex-col">
                    <span className="text-gray-900 dark:text-white font-bold text-lg font-ui">صلي على محمد</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-ui">ﷺ ﷺ ﷺ</span>
                </div>

                <button
                    onClick={(event) => {
                        event.stopPropagation();
                        dismissForever();
                    }}
                    aria-label="إغلاق التنبيه"
                    className="absolute top-2 left-2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="absolute bottom-0 right-0 left-0 h-1 bg-gray-100 dark:bg-gray-700 rounded-b-2xl overflow-hidden">
                    <div className="h-full bg-primary salawat-progress" />
                </div>
            </div>
        </div>
    );
}
