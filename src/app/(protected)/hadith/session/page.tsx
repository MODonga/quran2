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
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <LoaderIcon />
                <p className="text-muted-foreground font-ui">جاري التحضير للجلسة...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center mt-12">
                <p className="text-red-500">{error}</p>
                <Button onClick={initSession} className="mt-4">إعادة المحاولة</Button>
            </div>
        );
    }

    if (status === 'completed') {
        return (
            <div className="max-w-2xl mx-auto mt-12 text-center p-8 bg-white dark:bg-gray-800 rounded-2xl border-2 border-primary/10 shadow-xl">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h1 className="text-3xl font-ui font-bold mb-4">ما شاء الله!</h1>
                <p className="text-xl text-muted-foreground mb-8">{message || 'لقد أتممت جميع الأحاديث المتوفرة حالياً.'}</p>
                <Button onClick={() => router.push('/hadith/dashboard')}>العودة للرئيسية</Button>
            </div>
        );
    }

    if (status === 'quizzing') {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:py-20 lg:py-24 transition-all duration-500">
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
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:py-20 lg:py-24 transition-all duration-500">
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
            <div className="text-center mt-12">
                <p className="text-red-500">حدث خطأ في جلب البيانات</p>
                <Button onClick={initSession} className="mt-4">إعادة المحاولة</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
            <main className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-4">
                        <div className="flex-1">
                            <h1 className="text-3xl md:text-4xl font-ui font-bold text-gray-900 dark:text-white mb-4">
                                {mode === 'review' ? 'مراجعة الحديث' : 'حفظ حديث جديد'}
                            </h1>
                        </div>

                        <div className="flex gap-2 shrink-0">
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-xl border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                                onClick={() => router.push('/hadith/dashboard')}
                            >
                                خروج
                            </Button>
                            {hadith && (
                                <Link href={`/hadith/${hadith.book_id}`}>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-primary hover:bg-primary/5 rounded-xl"
                                    >
                                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                        تصفح الكتاب
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-primary/5 to-transparent p-4 rounded-xl border border-primary/10">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-primary/20 shadow-sm">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                <span className="font-ui font-semibold text-primary">{hadith.book?.name}</span>
                            </div>

                            {hadith.chapter && (
                                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                                    <span className="font-ui text-sm text-gray-700 dark:text-gray-300">{hadith.chapter.name}</span>
                                </div>
                            )}

                            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>
                                <span className="font-ui text-sm font-medium text-gray-700 dark:text-gray-300">رقم {hadith.number_in_book}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SRS Review Alert */}
                {mode === 'review' && (
                    <div className="mb-8 bg-amber-50 dark:bg-amber-900/20 border-r-4 border-amber-500 p-5 rounded-xl shadow-sm">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 ml-3">
                                <svg className="h-6 w-6 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-amber-800 dark:text-amber-200 font-ui">وقت المراجعة!</h3>
                                <p className="text-amber-700 dark:text-amber-300 mt-1 font-ui">هذا الحديث مستحق للمراجعة اليوم بناءً على جدولك.</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="relative group transition-all duration-500">
                    <div className="flex flex-col items-center justify-center min-h-[500px] py-16 px-8 md:py-24 md:px-12 text-center bg-amber-50/20 dark:bg-amber-900/5 rounded-[2.5rem] border border-amber-100 dark:border-amber-900/20 shadow-sm relative overflow-hidden transition-colors">
                        {/* Decorative corners */}
                        <div className="absolute top-0 right-0 w-24 h-24 border-t-8 border-r-8 border-primary/10 rounded-tr-[2.5rem] m-6"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 border-b-8 border-l-8 border-primary/10 rounded-bl-[2.5rem] m-6"></div>

                        {hadith.grade && (
                            <div className="mb-8 relative z-10">
                                <span className={`px-6 py-2 rounded-full text-sm font-bold shadow-sm ${hadith.grade?.toLowerCase().includes('sahih')
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-amber-500 text-white'
                                    }`}>
                                    {formatGrade(hadith.grade)}
                                </span>
                            </div>
                        )}

                        <div className="max-w-3xl mx-auto space-y-8 relative z-10 transition-all duration-500">
                            <h2 className="font-hadith text-2xl md:text-3xl lg:text-3xl text-gray-900 dark:text-white antialiased" style={{ lineHeight: '2' }}>
                                {hadith.text}
                            </h2>
                        </div>

                        <div className="mt-12 relative z-10">
                            <div className="w-14 h-14 rounded-full border-2 border-primary/20 flex items-center justify-center text-primary/60 font-ui text-lg font-bold">
                                {hadith.number_in_book}
                            </div>
                        </div>
                    </div>

                    {/* Shadow decoration */}
                    <div className="absolute -inset-1 bg-gradient-to-b from-primary/5 to-transparent blur-2xl opacity-50 -z-10 rounded-[3rem]"></div>
                </div>

                <div className="mt-16 flex justify-center max-w-lg mx-auto">
                    <Button
                        className="h-16 px-16 text-2xl font-ui shadow-2xl shadow-primary/20 rounded-2xl w-full transition-all hover:scale-[1.02] bg-primary hover:bg-emerald-700"
                        onClick={startQuiz}
                        disabled={isLoading}
                    >
                        {isLoading ? <LoaderIcon /> : (
                            <>
                                <svg className="w-7 h-7 ml-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                تم الحفظ، ابدأ الاختبار
                            </>
                        )}
                    </Button>
                </div>

                <div className="mt-16 text-center max-w-lg mx-auto">
                    <div className="inline-flex items-center gap-3 px-6 py-3 bg-gray-50 dark:bg-gray-800/50 rounded-2xl text-gray-500 dark:text-gray-400 font-ui text-sm italic backdrop-blur-sm">
                        <svg className="w-5 h-5 text-primary/40" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" /></svg>
                        نصيحة: اقرأ الحديث عدة مرات بتركيز قبل البدء في الاختبار لترسيخ الحفظ.
                    </div>
                </div>
            </main>
        </div>
    );
}
