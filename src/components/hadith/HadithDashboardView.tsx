'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useHadithDashboardStore } from '@/store/hadith-dashboard.store';
import StatCard from '@/components/dashboard/StatCard';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/StatusStates';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function HadithDashboardView() {
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const { stats, isLoading, error, fetchStats } = useHadithDashboardStore();

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors pb-20">
            {/* Header Section */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-10 transition-colors">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <Link href="/profile" className="flex items-center gap-4 group cursor-pointer">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold group-hover:scale-110 transition-transform">
                            {user?.name?.charAt(0)}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white font-ui leading-none">
                                لوحة تحكم الأحاديث
                            </h1>
                            <p className="text-xs text-gray-500 dark:text-gray-400 font-ui mt-1">
                                أهلاً بك، {user?.name} 👋
                            </p>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Link
                            href="/"
                            className="p-2.5 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all"
                            title="الرئيسية"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="p-2.5 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                            title="تسجيل الخروج"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {error ? (
                    <ErrorState message={error} onRetry={fetchStats} />
                ) : (
                    <>
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {isLoading ? (
                                <>
                                    <StatCardSkeleton />
                                    <StatCardSkeleton />
                                </>
                            ) : (
                                <>
                                    <StatCard
                                        label="الأحاديث المحفوظة"
                                        value={stats?.memorized_hadiths || 0}
                                        type="primary"
                                        icon={
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                            </svg>
                                        }
                                    />
                                    <StatCard
                                        label="أيام الالتزام (Streak)"
                                        value={stats?.streak || 0}
                                        type="primary"
                                        icon={
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                                            </svg>
                                        }
                                    />
                                </>
                            )}
                        </div>

                        {/* Review Alerts */}
                        {stats?.has_pending_reviews && (
                            <Link href="/hadith/session" className="flex bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 p-6 rounded-2xl items-center gap-4 group hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-all">
                                <div className="w-14 h-14 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-amber-900 dark:text-amber-400 font-ui">وقت مراجعة الأحاديث!</h3>
                                    <p className="text-amber-700 dark:text-amber-500 font-ui">لديك أحاديث مستحقة للمراجعة الآن بناءً على جدولك</p>
                                </div>
                                <svg className="w-6 h-6 text-amber-400 group-hover:translate-x-[-4px] transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </Link>
                        )}

                        {/* CTA Section */}
                        {!isLoading && (
                            <div className="flex flex-col items-center justify-center py-12 space-y-6">
                                <Button
                                    className="h-16 px-12 text-xl font-ui shadow-xl shadow-primary/20 rounded-2xl"
                                    onClick={() => router.push('/hadith/session')}
                                >
                                    <svg className="w-6 h-6 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    بدء جلسة حفظ جديدة
                                </Button>
                                <p className="text-gray-400 dark:text-gray-500 font-ui">
                                    سيتم توجيهك إلى الحديث التالي في خطة حفظك
                                </p>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
