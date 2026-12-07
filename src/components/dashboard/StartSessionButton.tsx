'use client';

import { useRouter } from 'next/navigation';

interface StartSessionButtonProps {
    hasPendingReviews?: boolean;
}

const ArrowIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
    </svg>
);

export default function StartSessionButton({ hasPendingReviews = false }: StartSessionButtonProps) {
    const router = useRouter();

    // Reviews run inside the session page, so both branches open the same route.
    const openSession = () => router.push('/quran/session');

    if (hasPendingReviews) {
        return (
            <div className="w-full">
                <span className="btn-knob-wrap block w-full">
                    <button onClick={openSession} className="btn btn-primary w-full font-ui">
                        أكمل مراجعات اليوم أولًا
                        <span className="btn-knob" aria-hidden>
                            <ArrowIcon />
                        </span>
                    </button>
                </span>
                <p className="helper mt-3 text-center">
                    لا تبدأ حفظًا جديدًا قبل إنهاء مراجعات اليوم.
                </p>
            </div>
        );
    }

    return (
        <span className="btn-knob-wrap block w-full">
            <button onClick={openSession} className="btn btn-primary w-full font-ui">
                ابدأ جلسة اليوم
                <span className="btn-knob" aria-hidden>
                    <ArrowIcon />
                </span>
            </button>
        </span>
    );
}
