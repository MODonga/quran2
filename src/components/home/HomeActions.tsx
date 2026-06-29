'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { useEffect, useState } from 'react';

export default function HomeActions() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className="flex gap-4 flex-col sm:flex-row w-full max-w-xs sm:max-w-none justify-center opacity-0">
                <div className="px-8 py-4 rounded-xl font-ui font-bold bg-primary text-white">ابدأ الآن</div>
                <div className="px-8 py-4 rounded-xl font-ui font-bold bg-white text-primary border border-primary/20">تسجيل الدخول</div>
            </div>
        );
    }

    if (isAuthenticated) {
        return (
            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-2xl px-4">
                <Link
                    href="/quran/dashboard"
                    className="bg-primary text-white px-12 py-4 rounded-xl font-ui font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-primary/20 text-center text-lg flex-1 min-w-[200px]"
                >
                    مراجعة القرآن
                </Link>
                <Link
                    href="/hadith/dashboard"
                    className="bg-white dark:bg-gray-800 text-primary border-2 border-primary/20 dark:border-primary/40 px-12 py-4 rounded-xl font-ui font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-lg shadow-black/5 text-center text-lg flex-1 min-w-[200px]"
                >
                    حفظ الأحاديث
                </Link>
            </div>
        );
    }

    return (
        <div className="flex gap-4 flex-col sm:flex-row w-full max-w-xs sm:max-w-none justify-center">
            <Link
                href="/register"
                className="bg-primary text-white px-8 py-4 rounded-xl font-ui font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-primary/20 text-center"
            >
                ابدأ الآن
            </Link>
            <Link
                href="/login"
                className="bg-white dark:bg-gray-800 text-primary border border-primary/20 dark:border-primary/40 px-8 py-4 rounded-xl font-ui font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all text-center"
            >
                تسجيل الدخول
            </Link>
        </div>
    );
}
