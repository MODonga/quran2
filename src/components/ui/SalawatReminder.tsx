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
        <div className="fixed bottom-6 start-6 z-50 animate-reveal-up">
            <div
                onClick={dismiss}
                className="relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-[16px] border border-hairline bg-surface py-3 pe-10 ps-4 shadow-lg"
            >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-tint font-display text-[18px] text-pine">
                    ﷺ
                </span>

                <span className="flex flex-col">
                    <span className="font-ui text-[15px] font-semibold text-ink">صلي على محمد</span>
                    <span className="caption">تذكير كل دقيقة</span>
                </span>

                <button
                    onClick={(event) => {
                        event.stopPropagation();
                        dismissForever();
                    }}
                    aria-label="إغلاق التنبيه"
                    className="absolute end-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-ink-3 hover:bg-paper-soft hover:text-ink"
                >
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-paper-soft">
                    <span className="block h-full bg-pine salawat-progress" />
                </span>
            </div>
        </div>
    );
}
