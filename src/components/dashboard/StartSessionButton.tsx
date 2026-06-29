'use client';

import { useState } from 'react';
import { dashboardApi } from '@/lib/dashboard.api';
import { useRouter } from 'next/navigation';

interface StartSessionButtonProps {
    hasPendingReviews?: boolean;
}

export default function StartSessionButton({ hasPendingReviews = false }: StartSessionButtonProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleStartSession = () => {
        if (loading || hasPendingReviews) return;
        router.push('/quran/session');
    };

    if (hasPendingReviews) {
        return (
            <div className="w-full">
                <button
                    onClick={() => router.push('/review')}
                    className="w-full py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold font-ui text-lg shadow-lg shadow-orange-500/20 transition-all duration-200 transform hover:-translate-y-0.5 flex items-center justify-center gap-3"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    أكمل المراجعات للمتابعة
                </button>
                <p className="mt-2 text-center text-xs text-orange-600 font-ui font-medium">
                    ⚠️ لا يمكنك بدء حفظ جديد قبل إنهاء مراجعات اليوم.
                </p>
            </div>
        );
    }

    return (
        <button
            onClick={handleStartSession}
            disabled={loading}
            className={`
                w-full py-4 rounded-xl text-white font-bold font-ui text-lg shadow-lg shadow-primary/20
                transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-primary/30
                flex items-center justify-center gap-3
                ${loading ? 'bg-primary/80 cursor-wait' : 'bg-primary hover:bg-emerald-700'}
            `}
        >
            {loading ? (
                <span>جاري التحضير...</span>
            ) : (
                <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    ابدأ جلسة اليوم
                </>
            )}
        </button>
    );
}
