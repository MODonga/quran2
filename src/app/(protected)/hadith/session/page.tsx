"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useHadithSessionStore } from '@/store/hadith-session.store';
import { Button } from '@/components/ui/Button';
import HadithQuizView from '@/components/hadith/HadithQuizView';
import HadithResultView from '@/components/hadith/HadithResultView';

const LoaderIcon = () => (
    <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

export default function HadithSessionPage() {
    const router = useRouter();
    const {
        currentHadith,
        status,
        mode,
        isLoading,
        error,
        message,
        questions,
        currentQuestionIndex,
        isSubmittingAnswer,
        lastAnswerResult,
        score,
        quizSuccess,
        initSession,
        startQuiz,
        submitAnswer,
        nextQuestion,
        retryQuiz,
        continueSession,
        resetSession
    } = useHadithSessionStore();

    useEffect(() => {
        initSession();
        return () => resetSession();
    }, [initSession, resetSession]);

    const formatGrade = (grade: string | null) => {
        if (!grade) return null;
        if (grade.toLowerCase() === 'sahih') return 'صحيح';
        if (grade.toLowerCase() === 'hasan') return 'حسن';
        if (grade.toLowerCase() === 'daif') return 'ضعيف';
        return grade;
    };

    if (isLoading && !currentHadith) {
        return (
            <div className="mx-auto max-w-3xl space-y-4 py-10">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-64 w-full rounded-[24px]" />
                <div className="skeleton h-12 w-48 rounded-full" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-xl">
                <div className="card text-center">
                    <h2 className="h2 mb-3">تعذّر تحضير الجلسة</h2>
                    <p className="body-sm mb-8 text-ink-2">{error}</p>
                    <Button onClick={initSession}>إعادة المحاولة</Button>
                </div>
            </div>
        );
    }

    if (status === 'completed') {
        return (
            <div className="mx-auto max-w-2xl">
                <div className="card hero-card text-center">
                    <span className="chip chip-sage mb-6">أُنجز</span>
                    <h1 className="h1 mb-3">أتممت الأحاديث المتاحة</h1>
                    <p className="body-sm mx-auto mb-8 max-w-[44ch] text-ink-2">
                        {message || 'لا توجد أحاديث أخرى في خطتك الآن.'}
                    </p>
                    <Button onClick={() => router.push('/hadith/dashboard')}>العودة للوحة الأحاديث</Button>
                </div>
            </div>
        );
    }

    if (status === 'quizzing') {
        return (
            <div className="mx-auto flex max-w-3xl flex-col items-center py-4">
                <HadithQuizView
                    questions={questions}
                    currentIndex={currentQuestionIndex}
                    onAnswer={submitAnswer}
                    isSubmitting={isSubmittingAnswer}
                    lastResult={lastAnswerResult}
                    onNext={nextQuestion}
                />
            </div>
        );
    }

    if (status === 'result') {
        return (
            <div className="mx-auto flex max-w-2xl flex-col items-center py-4">
                <HadithResultView
                    score={score}
                    totalQuestions={questions.length}
                    quizSuccess={quizSuccess}
                    currentHadith={currentHadith}
                    onRetry={retryQuiz}
                    onContinue={continueSession}
                    isLoading={isLoading}
                />
            </div>
        );
    }

    const hadith = currentHadith;

    if (!hadith) {
        return (
            <div className="card text-center">
                <h2 className="h2 mb-3">تعذّر جلب الحديث</h2>
                <p className="body-sm mb-6 text-ink-2">حاول مرة أخرى.</p>
                <Button onClick={initSession}>إعادة المحاولة</Button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6 pb-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow-ar mb-2">{mode === 'review' ? 'مراجعة' : 'حفظ جديد'}</p>
                    <h1 className="h1">{mode === 'review' ? 'مراجعة حديث' : 'حفظ حديث'}</h1>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary" onClick={() => router.push('/hadith/dashboard')}>
                        خروج
                    </Button>
                    <Link href={`/hadith/${hadith.book_id}`} className="btn btn-ghost no-underline">
                        تصفح الكتاب
                    </Link>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-pine">{hadith.book?.name}</span>
                {hadith.chapter && <span className="chip chip-neutral">{hadith.chapter.name}</span>}
                <span className="chip chip-neutral tnum">رقم {hadith.number_in_book}</span>
                {hadith.grade && (
                    <span className={`chip ${hadith.grade?.toLowerCase().includes('sahih') ? 'chip-sage' : 'chip-gold'}`}>
                        {formatGrade(hadith.grade)}
                    </span>
                )}
            </div>

            {mode === 'review' && (
                <div className="flex items-start gap-3 rounded-[12px] border border-[rgba(155,130,78,0.45)] bg-[rgba(155,130,78,0.08)] px-4 py-3">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    <p className="font-ui text-[13px] leading-6 text-ink-2">هذا الحديث مستحق للمراجعة اليوم بناءً على جدولك.</p>
                </div>
            )}

            <section className="hero-card border border-hairline bg-surface p-6 md:p-10">
                <div className="rounded-[16px] border border-hairline bg-paper-soft px-4 py-12 md:px-10 md:py-16">
                    <p className="quran-text text-center text-[22px] leading-[2] md:text-[28px]">{hadith.text}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                    <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">HADITH</span>
                    <span className="font-mono text-[15px] font-medium tnum text-ink">{hadith.number_in_book}</span>
                </div>
            </section>

            <span className="btn-knob-wrap block w-full">
                <Button className="w-full" onClick={startQuiz} disabled={isLoading}>
                    {isLoading ? (
                        <LoaderIcon />
                    ) : (
                        <>
                            تم الحفظ، ابدأ الاختبار
                            <span className="btn-knob" aria-hidden>
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
                                </svg>
                            </span>
                        </>
                    )}
                </Button>
            </span>

            <p className="helper text-center">اقرأ الحديث عدة مرات بتركيز قبل بدء الاختبار.</p>
        </div>
    );
}
