'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useSessionStore } from '@/store/session.store';
import { useIsClient } from '@/lib/useIsClient';
import AyahDisplay from '@/components/session/AyahDisplay';
import StartQuizButton from '@/components/session/StartQuizButton';
import QuizView from '@/components/quiz/QuizView';
import ResultView from '@/components/session/ResultView';

const ReviewNotice = ({ children }: { children: React.ReactNode }) => (
    <div className="mb-6 flex items-start gap-3 rounded-[12px] border border-[rgba(155,130,78,0.45)] bg-[rgba(155,130,78,0.08)] px-4 py-3">
        <svg className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
        <p className="font-ui text-[13px] leading-6 text-ink-2">{children}</p>
    </div>
);

export default function SessionView() {
    const router = useRouter();
    const isClient = useIsClient();
    const {
        currentAyah,
        status,
        mode,
        isLoading,
        error,
        initSession,
        startQuiz,
        questions,
        currentQuestionIndex,
        submitAnswer,
        isSubmittingAnswer,
        lastAnswerResult,
        nextQuestion,
    } = useSessionStore();

    const [booted, setBooted] = useState(false);

    useEffect(() => {
        let alive = true;
        Promise.resolve(initSession()).finally(() => {
            if (alive) setBooted(true);
        });
        return () => {
            alive = false;
            useSessionStore.getState().resetSession();
        };
    }, [initSession]);

    useEffect(() => {
        if (!isClient || !booted) return;
        if (isLoading || status === 'loading') return;
        if (status === 'idle' && !currentAyah) {
            router.replace('/quran/dashboard');
        }
    }, [isClient, booted, status, currentAyah, isLoading, router]);

    if (isLoading && !currentAyah && status !== 'quizzing') {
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
                    <div className="flex flex-wrap justify-center gap-3">
                        <button onClick={() => void initSession()} className="btn btn-primary font-ui">
                            حاول مرة أخرى
                        </button>
                        <button
                            onClick={() => router.push('/quran/dashboard')}
                            className="btn btn-secondary font-ui"
                        >
                            العودة للوحة التحكم
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (status === 'quizzing') {
        return (
            <div className="mx-auto flex max-w-3xl flex-col items-center py-6">
                {mode === 'review' && (
                    <div className="w-full">
                        <ReviewNotice>أنت في وضع المراجعة. أجب على الأسئلة لإتمام مراجعتك اليومية.</ReviewNotice>
                    </div>
                )}
                <QuizView
                    questions={questions}
                    currentIndex={currentQuestionIndex}
                    onAnswer={submitAnswer}
                    isSubmitting={isSubmittingAnswer}
                    lastResult={lastAnswerResult}
                    onNext={nextQuestion}
                    loading={isLoading}
                />
            </div>
        );
    }

    if (status === 'result') {
        return (
            <div className="mx-auto flex max-w-2xl flex-col items-center py-6">
                <ResultView />
            </div>
        );
    }

    return (
        <div className="mx-auto flex max-w-4xl flex-col justify-center py-4">
            {currentAyah && (
                <div className="animate-reveal-up">
                    {mode === 'review' && (
                        <ReviewNotice>
                            لديك آيات مستحقة للمراجعة. لا تبدأ حفظًا جديدًا قبل إتمام المراجعة.
                        </ReviewNotice>
                    )}
                    <AyahDisplay
                        text={currentAyah.text}
                        surah={currentAyah.surah_name}
                        surahId={currentAyah.surah_id}
                        ayahNumber={currentAyah.ayah_number}
                    />

                    <div className="mt-8">
                        <StartQuizButton onClick={() => void startQuiz()} loading={isLoading} />
                    </div>
                </div>
            )}
        </div>
    );
}
