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
            <div className="mx-auto max-w-3xl space-y-4 py-6">
                <div className="skeleton h-4 w-28" />
                <div className="skeleton h-24 w-full rounded-[24px]" />
                <div className="skeleton h-64 w-full rounded-[24px]" />
            </div>
        );
    }

    // --- Error State ---
    if (error) {
        return (
            <div className="mx-auto max-w-md">
                <div className="card text-center">
                    <h2 className="h2 mb-3">تعذّر تحميل الاختبار</h2>
                    <p className="body-sm mb-8 text-ink-2">{error}</p>
                    <button onClick={() => router.back()} className="btn btn-primary font-ui">
                        العودة
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6 pb-12">
            <div className="flex items-center justify-between gap-4">
                <button
                    onClick={() => router.back()}
                    className="btn btn-ghost gap-2 font-ui"
                >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
                    </svg>
                    العودة
                </button>
                <div className="text-center">
                    <p className="eyebrow-ar">اختبار الحفظ</p>
                    {hadith && <p className="caption mt-1 tnum">حديث رقم {hadith.number_in_book}</p>}
                </div>
                <span className="w-20" aria-hidden />
            </div>

            {hadith && !isFinished && (
                <div className="rounded-[16px] border border-hairline bg-paper-soft px-5 py-6">
                    <p className="quran-text text-[18px] leading-[2] md:text-[20px]">{hadith.text}</p>
                </div>
            )}

            <div className="flex justify-center">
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
