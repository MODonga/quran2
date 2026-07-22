'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSessionStore } from '@/store/session.store';
import AyahDisplay from '@/components/session/AyahDisplay';
import StartQuizButton from '@/components/session/StartQuizButton';
import QuizView from '@/components/quiz/QuizView';
import ResultView from '@/components/session/ResultView';

export default function SessionView() {
    const router = useRouter();
    const {
        currentAyah,
        status,
        mode, // Get mode
        isLoading,
        error,
        initSession,
        startQuiz,
        questions,
        currentQuestionIndex,
        submitAnswer,
        isSubmittingAnswer,
        lastAnswerResult,
        nextQuestion
    } = useSessionStore();

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        initSession();
        // Cleanup on unmount
        return () => useSessionStore.getState().resetSession();
    }, [initSession]);

    useEffect(() => {
        if (!mounted) return;

        // Give initSession a moment to start if needed, but usually isLoading is flipped synchronously
        if (isLoading || status === 'loading') return;

        if (status === 'idle' && !currentAyah) {
            // Only redirect if we've ostensibly finished or never started
            router.push('/quran/dashboard');
        }
    }, [status, currentAyah, isLoading, router, mounted]);

    if (isLoading && !currentAyah && status !== 'quizzing') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:py-20 transition-colors">
                <div className="font-ui text-gray-500 dark:text-gray-400 text-lg animate-pulse">
                    {mode === 'review' ? 'جاري تحضير المراجعة...' : 'جاري تحضير الجلسة...'}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:py-20 transition-colors">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm text-center max-w-md border border-gray-100 dark:border-gray-700">
                    <div className="text-red-500 text-xl mb-4">⚠️</div>
                    <p className="font-ui text-gray-700 dark:text-gray-300 mb-6">{error}</p>
                    <button
                        onClick={() => initSession()}
                        className="px-6 py-2 bg-primary text-white rounded-lg font-ui hover:bg-emerald-700 transition-colors"
                    >
                        حاول مرة أخرى
                    </button>
                </div>
            </div>
        );
    }

    if (status === 'quizzing') {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:py-20 lg:py-24 transition-all duration-500">
                {/* Review mode banner */}
                {mode === 'review' && (
                    <div className="w-full max-w-2xl mb-6 bg-amber-50 dark:bg-amber-900/20 border-r-4 border-amber-500 p-4 rounded-lg shadow-sm">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 ml-3">
                                <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-amber-800 dark:text-amber-200 font-ui">وقت المراجعة!</h3>
                                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1 font-ui">
                                    أنت الآن في وضع المراجعة. أجب على الأسئلة لإتمام مراجعتك اليومية.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
                <QuizView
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
                <ResultView />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col transition-colors">
            <main className="flex-grow flex items-center justify-center py-12 px-4 sm:py-5 sm:px-6 lg:py-30 lg:px-8">
                <div className="w-full max-w-4xl flex flex-col justify-center">

                    {currentAyah && (
                        <div className="transition-all duration-500 ease-in-out transform translate-y-0 opacity-100">

                            {/* SRS Review Alert */}
                            {mode === 'review' && (
                                <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border-r-4 border-amber-500 p-4 rounded-lg shadow-sm">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 ml-3">
                                            <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-amber-800 dark:text-amber-200 font-ui">
                                                وقت المراجعة!
                                            </h3>
                                            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1 font-ui">
                                                لديك آيات مستحقة للمراجعة. لا يمكنك بدء حفظ جديد قبل إتمام المراجعة.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <AyahDisplay
                                text={currentAyah.text}
                                surah={currentAyah.surah_name}
                                surahId={currentAyah.surah_id}
                                ayahNumber={currentAyah.ayah_number}
                            />

                            <div className="mt-10">
                                <StartQuizButton onClick={startQuiz} loading={isLoading} />
                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}
