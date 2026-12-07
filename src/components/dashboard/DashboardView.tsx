'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { useAuthStore } from '@/store/auth.store';
import { useDashboardStore } from '@/store/dashboard.store';
import StatCard from '@/components/dashboard/StatCard';
import LastAyahCard from '@/components/dashboard/LastAyahCard';
import StartSessionButton from '@/components/dashboard/StartSessionButton';
import { StatCardSkeleton, LastAyahSkeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/StatusStates';

const BookIcon = (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

const FlameIcon = (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
    </svg>
);

export default function DashboardView() {
    const router = useRouter();
    const { user } = useAuthStore();
    const { stats, lastAyah, isLoading, error, fetchDashboardData } = useDashboardStore();

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    return (
        <div className="space-y-8 pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow-ar mb-2">لوحة التحكم</p>
                    <h1 className="h1">أهلًا بك، {user?.name?.split(' ')[0] ?? 'بك'}</h1>
                    <p className="body-sm mt-2">جلسة واحدة اليوم تكفي للمحافظة على ما حفظت.</p>
                </div>
                <Link href="/quran/stats" className="btn btn-secondary no-underline">
                    الإحصائيات الكاملة
                </Link>
            </div>

            {error ? (
                <ErrorState message={error} onRetry={fetchDashboardData} />
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                        {isLoading ? (
                            <>
                                <StatCardSkeleton />
                                <StatCardSkeleton />
                            </>
                        ) : (
                            <>
                                <StatCard
                                    label="الآيات المحفوظة"
                                    value={stats?.memorized_ayahs || 0}
                                    type="primary"
                                    onClick={() => router.push('/quran/stats')}
                                    icon={BookIcon}
                                />
                                <StatCard
                                    label="أيام الالتزام"
                                    value={stats?.streak || 0}
                                    type="primary"
                                    onClick={() => router.push('/quran/stats')}
                                    icon={FlameIcon}
                                />
                            </>
                        )}
                    </div>

                    {isLoading ? <LastAyahSkeleton /> : lastAyah && (
                        <LastAyahCard
                            surah={lastAyah.surah}
                            ayahText={lastAyah.text}
                            ayahNumber={lastAyah.id}
                        />
                    )}

                    {!isLoading && (
                        <div className="pt-2">
                            <StartSessionButton hasPendingReviews={stats?.has_pending_reviews} />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
