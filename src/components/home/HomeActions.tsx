'use client';

import Link from 'next/link';

import { useAuthStore } from '@/store/auth.store';
import { useIsClient } from '@/lib/useIsClient';

const ArrowIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
    </svg>
);

export default function HomeActions() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const isClient = useIsClient();

    if (!isClient) {
        return (
            <div className="flex flex-col items-center gap-4 opacity-0 sm:flex-row">
                <span className="btn btn-primary h-[52px] px-6">ابدأ الآن</span>
                <span className="btn btn-ghost">تسجيل الدخول</span>
            </div>
        );
    }

    if (isAuthenticated) {
        return (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
                <span className="btn-knob-wrap">
                    <Link href="/quran/dashboard" className="btn btn-primary no-underline">
                        متابعة المراجعة
                        <span className="btn-knob" aria-hidden>
                            <ArrowIcon />
                        </span>
                    </Link>
                </span>
                <Link href="/hadith/dashboard" className="btn btn-ghost gap-2 no-underline">
                    حفظ الأحاديث
                    <ArrowIcon />
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
            <span className="btn-knob-wrap">
                <Link href="/register" className="btn btn-primary no-underline">
                    ابدأ الآن
                    <span className="btn-knob" aria-hidden>
                        <ArrowIcon />
                    </span>
                </Link>
            </span>
            <Link href="/login" className="btn btn-ghost gap-2 no-underline">
                تسجيل الدخول
                <ArrowIcon />
            </Link>
        </div>
    );
}
