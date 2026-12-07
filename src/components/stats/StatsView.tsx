'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useStatsStore } from '@/store/stats.store';
import AccuracyChart from '@/components/stats/AccuracyChart';
import FailedAyahsList from '@/components/stats/FailedAyahsList';
import StatCard from '@/components/dashboard/StatCard';
import { DetailedStatsSkeleton } from '@/components/ui/Skeleton';
import { ErrorState, EmptyState } from '@/components/ui/StatusStates';

const icon = (path: string) => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
);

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
        <div className="space-y-8 pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow-ar mb-2">الإحصائيات</p>
                    <h1 className="h1">ما ثبت وما يحتاج مراجعة</h1>
                    <p className="body-sm mt-2">أرقامك من الجلسات التي أكملتها.</p>
                </div>
                <button
                    onClick={() => router.push('/quran/dashboard')}
                    className="btn btn-secondary font-ui"
                >
                    العودة للوحة التحكم
                </button>
            </div>

            {isLoading && memorizedAyahs === 0 ? (
                <DetailedStatsSkeleton />
            ) : error ? (
                <div className="card">
                    <ErrorState message={error} onRetry={fetchStats} />
                </div>
            ) : memorizedAyahs === 0 ? (
                <div className="card">
                    <EmptyState
                        title="لا توجد بيانات بعد"
                        message="ابدأ أول جلسة اليوم لتظهر أرقامك هنا."
                        action={
                            <button
                                onClick={() => router.push('/quran/session')}
                                className="btn btn-primary font-ui"
                            >
                                ابدأ الجلسة
                            </button>
                        }
                    />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
                        <StatCard
                            label="الآيات المحفوظة"
                            value={memorizedAyahs}
                            type="primary"
                            icon={icon('M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253')}
                        />
                        <StatCard
                            label="أيام الالتزام"
                            value={streak}
                            type="primary"
                            icon={icon('M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z')}
                        />
                        <StatCard
                            label="إجمالي أيام الحفظ"
                            value={totalDays}
                            icon={icon('M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z')}
                        />
                        <StatCard
                            label="متوسط الإتقان"
                            value={`${accuracy}%`}
                            type="success"
                            icon={icon('M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z')}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
                        <div className="card flex items-center justify-center lg:col-span-1">
                            <AccuracyChart percentage={accuracy} />
                        </div>
                        <div className="lg:col-span-2">
                            <FailedAyahsList ayahs={mostFailedAyahs} />
                        </div>
                    </div>

                    <div className="dark-section hero-card p-8 text-center md:p-12">
                        <p className="eyebrow mb-4 text-sage">تذكير</p>
                        <h2 className="h2 mb-3 text-ink-text">«خياركم من تعلم القرآن وعلمه»</h2>
                        <p className="body-sm mx-auto mb-8 max-w-[52ch] text-ink-text-2">
                            كل آية تحفظها خطوة، وخير العمل أدومه وإن قل. جلسة واحدة اليوم تحفظ ما بنيت.
                        </p>
                        <button
                            onClick={() => router.push('/quran/session')}
                            className="btn btn-primary font-ui"
                        >
                            ابدأ جلسة اليوم
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
