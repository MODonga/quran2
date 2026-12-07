'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { hadithApi, Hadith, HadithQuestion } from '@/lib/hadith.api';
import { getErrorMessage } from '@/lib/errorHelper';
import HadithQuizView from '@/components/hadith/HadithQuizView';
import HadithResultView from '@/components/hadith/HadithResultView';

export default function HadithQuizPage({ params }: { params: Promise<{ hadithId: string }> }) {
    const { hadithId } = use(params);
    const router = useRouter();

    const [hadith, setHadith] = useState<Hadith | null>(null);
    const [questions, setQuestions] = useState<HadithQuestion[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lastResult, setLastResult] = useState<{ correct: boolean; feedback?: string } | null>(null);
    const [isFinished, setIsFinished] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const [hadithData, questionsData] = await Promise.all([
                    hadithApi.getHadith(parseInt(hadithId)),
                    hadithApi.generateQuiz(parseInt(hadithId)),
                ]);
                setHadith(hadithData);
                setQuestions(questionsData);
            } catch (error) {
                setError(getErrorMessage(error, 'فشل في تحميل الاختبار. تأكد أن الحديث موجود.'));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [hadithId]);

    const handleAnswer = async (answer: { correct: boolean }) => {
        setIsSubmitting(true);
        try {
            await hadithApi.submitQuizAnswer(parseInt(hadithId), answer.correct);
            if (answer.correct) setScore(prev => prev + 1);
            setLastResult({ correct: answer.correct });
        } catch {
            setLastResult({ correct: answer.correct });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setLastResult(null);
        } else {
            setIsFinished(true);
        }
    };

    const handleRetry = () => {
        setCurrentIndex(0);
        setScore(0);
        setLastResult(null);
        setIsFinished(false);
    };

    const handleContinue = async () => {
        // Mark as memorized and go back
        try {
            await hadithApi.confirmMemorization(parseInt(hadithId), true);
        } catch { /* ignore */ }
        router.push('/hadith/dashboard');
    };

    const quizSuccess = questions.length > 0 && (score / questions.length) >= 0.8;

    // --- Loading State ---
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="text-gray-500 dark:text-gray-400 font-ui">جاري تحميل الاختبار...</p>
                </div>
            </div>
        );
    }

    // --- Error State ---
    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center max-w-md border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
                    <div className="text-4xl">⚠️</div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white font-ui">تعذّر تحميل الاختبار</h2>
                    <p className="text-gray-500 dark:text-gray-400 font-ui text-sm">{error}</p>
                    <button
                        onClick={() => router.back()}
                        className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold font-ui hover:bg-emerald-700 transition-all"
                    >
                        العودة
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors" dir="rtl">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-10">
                <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-800 dark:hover:text-white transition-colors font-ui text-sm"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        العودة
                    </button>
                    <div className="text-center">
                        <h1 className="text-base font-bold text-gray-900 dark:text-white font-ui">اختبار الحفظ</h1>
                        {hadith && (
                            <p className="text-xs text-gray-400 dark:text-gray-500 font-ui">
                                حديث رقم {hadith.number_in_book}
                            </p>
                        )}
                    </div>
                    <div className="w-16" /> {/* spacer */}
                </div>
            </header>

            {/* Hadith Preview */}
            {hadith && !isFinished && (
                <div className="max-w-3xl mx-auto px-4 pt-6">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 mb-6 shadow-sm">
                        <p className="text-gray-700 dark:text-gray-300 leading-loose text-right" style={{ fontFamily: 'var(--font-quran, serif)', fontSize: '1.05rem' }}>
                            {hadith.text}
                        </p>
                    </div>
                </div>
            )}

            {/* Quiz or Result */}
            <div className="max-w-3xl mx-auto px-4 pb-12 flex justify-center">
                {isFinished ? (
                    <HadithResultView
                        score={score}
                        totalQuestions={questions.length}
                        quizSuccess={quizSuccess}
                        currentHadith={hadith}
                        onRetry={handleRetry}
                        onContinue={handleContinue}
                        isLoading={false}
                    />
                ) : (
                    <HadithQuizView
                        questions={questions}
                        currentIndex={currentIndex}
                        onAnswer={handleAnswer}
                        isSubmitting={isSubmitting}
                        lastResult={lastResult}
                        onNext={handleNext}
                        loading={loading}
                    />
                )}
            </div>
        </div>
    );
}
