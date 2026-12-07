'use client';

import { useEffect } from 'react';
import { useStatsStore } from '@/store/stats.store';
import AccuracyChart from '@/components/stats/AccuracyChart';
import FailedAyahsList from '@/components/stats/FailedAyahsList';
import StatCard from '@/components/dashboard/StatCard';
import { useRouter } from 'next/navigation';
import { DetailedStatsSkeleton } from '@/components/ui/Skeleton';
import { ErrorState, EmptyState } from '@/components/ui/StatusStates';

export default function StatsView() {
    const router = useRouter();
    const {
        memorizedAyahs,
        streak,
        totalDays,
        accuracy,
        mostFailedAyahs,
        isLoading,
        error,
        fetchStats
    } = useStatsStore();

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors p-4 sm:p-6 lg:p-8" dir="rtl">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
                    <div>
                        <h1 className="text-3xl font-bold font-ui text-gray-900 dark:text-white mb-2">إحصائيات الحفظ</h1>
                        <p className="text-gray-500 dark:text-gray-400 font-ui text-sm">نظرة شاملة على تقدمك ورحلتك مع القرآن الكريم.</p>
                    </div>
                    <button
                        onClick={() => router.push('/quran/dashboard')}
                        className="px-6 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-ui text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm text-sm"
                    >
                        العودة للوحة التحكم
                    </button>
                </div>

                {isLoading && memorizedAyahs === 0 ? (
                    <DetailedStatsSkeleton />
                ) : error ? (
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 border border-gray-100 dark:border-gray-700">
                        <ErrorState message={error} onRetry={fetchStats} />
                    </div>
                ) : memorizedAyahs === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 border border-gray-100 dark:border-gray-700">
                        <EmptyState
                            title="لا توجد بيانات بعد"
                            message="ابدأ بحفظ أول آية اليوم لتظهر إحصائياتك هنا وتتابع تقدمك."
                            action={
                                <button
                                    onClick={() => router.push('/quran/session')}
                                    className="px-8 py-3 bg-primary text-white rounded-xl font-bold font-ui hover:bg-emerald-700"
                                >
                                    ابدأ الحفظ الآن
                                </button>
                            }
                        />
                    </div>
                ) : (
                    <>
                        {/* Main Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                            <StatCard
                                label="الآيات المحفوظة"
                                value={memorizedAyahs}
                                icon="📖"
                                type="success"
                            />
                            <StatCard
                                label="سلسلة الحفظ (Streak)"
                                value={`${streak} أيام`}
                                icon="🔥"
                                type="primary"
                            />
                            <StatCard
                                label="إجمالي أيام الحفظ"
                                value={totalDays}
                                icon="🗓️"
                                type="default"
                            />
                            <StatCard
                                label="متوسط الإتقان"
                                value={`${accuracy}%`}
                                icon="🎯"
                                type="primary"
                            />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Accuracy Section */}
                            <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col items-center justify-center transition-colors">
                                <AccuracyChart percentage={accuracy} />
                            </div>

                            {/* Failed Ayahs Section */}
                            <div className="lg:col-span-2">
                                <FailedAyahsList ayahs={mostFailedAyahs} />
                            </div>
                        </div>

                        {/* Social/Meta Motivational Card */}
                        <div className="mt-12 bg-gray-900 border border-gray-800 rounded-3xl p-8 text-center text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-primary/20 transition-all duration-700"></div>
                            <div className="relative z-10">
                                <h2 className="text-2xl font-bold font-ui mb-4">«خياركم من تعلم القرآن وعلمه»</h2>
                                <p className="text-gray-400 font-ui mb-8 max-w-2xl mx-auto text-sm leading-relaxed">
                                    كل آية تحفظها هي خطوة نحو علاقة أعمق مع كتاب الله. استمر في جهودك فخير العمل أدومه وإن قل.
                                </p>
                                <button
                                    onClick={() => router.push('/quran/session')}
                                    className="px-10 py-4 bg-primary text-white rounded-xl font-bold font-ui hover:bg-emerald-700 transition-all transform hover:scale-105"
                                >
                                    ابدأ جلسة حفظ جديدة
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
