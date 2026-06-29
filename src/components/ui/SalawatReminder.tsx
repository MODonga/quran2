'use client';

import { useState, useEffect, useCallback } from 'react';

export default function SalawatReminder() {
    const [isVisible, setIsVisible] = useState(false);

    const showReminder = useCallback(() => {
        setIsVisible(true);
        // Auto hide after 5 seconds
        const hideTimer = setTimeout(() => {
            setIsVisible(false);
        }, 10000);
        return () => clearTimeout(hideTimer);
    }, []);

    useEffect(() => {
        // Show every 60 seconds
        const intervalId = setInterval(() => {
            showReminder();
        }, 60000);

        // Initial show after 10 seconds of usage (optional, let's stick to 60s)
        // const initialTimer = setTimeout(showReminder, 10000);

        return () => {
            clearInterval(intervalId);
            // clearTimeout(initialTimer);
        };
    }, [showReminder]);

    if (!isVisible) return null;

    return (
        <div
            className="fixed bottom-6 right-6 z-[9999] animate-in slide-in-from-right-full duration-500 ease-out rtl:slide-in-from-left-full"
        >
            <div
                onClick={() => setIsVisible(false)}
                className="relative flex items-center gap-4 bg-white dark:bg-gray-800 border-2 border-primary/20 p-4 pr-6 pl-10 rounded-2xl shadow-xl cursor-pointer hover:border-primary/40 transition-all active:scale-95 group"
            >
                {/* Prophet Emblem Icon (Simple Decorative) */}
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl">
                    ﷺ
                </div>

                <div className="flex flex-col">
                    <span className="text-gray-900 dark:text-white font-bold text-lg font-ui">صلي على محمد</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-ui">ﷺ ﷺ ﷺ</span>
                </div>

                {/* Close Button (X) */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsVisible(false);
                    }}
                    className="absolute top-2 left-2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Progress Bar (Manual 5s countdown visual) */}
                <div className="absolute bottom-0 right-0 left-0 h-1 bg-gray-100 dark:bg-gray-700 rounded-b-2xl overflow-hidden">
                    <div className="h-full bg-primary animate-[progress_10s_linear_forwards]"></div>
                </div>
            </div>

            <style jsx>{`
        @keyframes progress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
        </div>
    );
}
