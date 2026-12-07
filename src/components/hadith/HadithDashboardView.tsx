'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { useHadithDashboardStore } from '@/store/hadith-dashboard.store';
import StatCard from '@/components/dashboard/StatCard';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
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

export default function HadithDashboardView() {
    const router = useRouter();
    const { stats, isLoading, error, fetchStats } = useHadithDashboardStore();

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return (
        <div className="space-y-8 pb-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow-ar mb-2">الأحاديث</p>
                    <h1 className="h1">لوحة الأحاديث</h1>
                    <p className="body-sm mt-2">نفس طريقة القرآن: حديث واحد، اختبار واحد.</p>
                </div>
                <Link href="/quran/dashboard" className="btn btn-secondary no-underline">
                    مراجعة القرآن
                </Link>
            </div>

            {error ? (
                <ErrorState message={error} onRetry={fetchStats} />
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
                                    label="الأحاديث المحفوظة"
                                    value={stats?.memorized_hadiths || 0}
                                    type="primary"
                                    icon={BookIcon}
                                />
                                <StatCard
                                    label="أيام الالتزام"
                                    value={stats?.streak || 0}
                                    type="primary"
                                    icon={FlameIcon}
                                />
                            </>
                        )}
                    </div>

                    {stats?.has_pending_reviews && (
                        <Link
                            href="/hadith/session"
                            className="group flex items-center gap-4 rounded-[12px] border border-[rgba(155,130,78,0.45)] bg-[rgba(155,130,78,0.08)] px-5 py-4 no-underline transition-colors hover:bg-[rgba(155,130,78,0.14)]"
                        >
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-gold-ink">
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </span>
                            <span className="flex-1">
                                <span className="block font-ui text-[15px] font-semibold text-ink">وقت مراجعة الأحاديث</span>
                                <span className="block caption">لديك أحاديث مستحقة الآن.</span>
                            </span>
                            <svg className="h-4 w-4 text-ink-2" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
                            </svg>
                        </Link>
                    )}

                    {!isLoading && (
                        <div className="pt-2">
                            <span className="btn-knob-wrap block w-full">
                                <button
                                    onClick={() => router.push('/hadith/session')}
                                    className="btn btn-primary w-full font-ui"
                                >
                                    ابدأ جلسة حديث
                                    <span className="btn-knob" aria-hidden>
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
                                        </svg>
                                    </span>
                                </button>
                            </span>
                            <p className="helper mt-3 text-center">سيُفتح الحديث التالي في خطة حفظك.</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
