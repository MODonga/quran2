'use client';

import type { AnswerResult, QuizAnswer, QuizQuestion } from '@/lib/session.api';
import CompleteQuestion from './CompleteQuestion';
import MCQQuestion from './MCQQuestion';
import OrderingQuestion from './OrderingQuestion';

interface QuizViewProps {
    questions: QuizQuestion[];
    currentIndex: number;
    onAnswer: (answer: QuizAnswer) => void;
    isSubmitting: boolean;
    lastResult: AnswerResult | null;
    onNext: () => void;
    loading?: boolean;
}

export default function QuizView({
    questions,
    currentIndex,
    onAnswer,
    isSubmitting,
    lastResult,
    onNext,
    loading = false,
}: QuizViewProps) {
    const currentQuestion = questions[currentIndex];
    const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

    if (loading && questions.length === 0) {
        return (
            <div className="card w-full space-y-4">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-6 w-2/3" />
                <div className="skeleton h-14 w-full" />
                <div className="skeleton h-14 w-full" />
                <div className="skeleton h-12 w-40 rounded-full" />
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="card w-full text-center">
                <h2 className="h2 mb-3">لا توجد أسئلة لهذه الجلسة</h2>
                <p className="body-sm text-ink-2">ارجع إلى لوحة التحكم وابدأ جلسة جديدة.</p>
            </div>
        );
    }

    const renderQuestion = () => {
        switch (currentQuestion.type) {
            case 'mcq':
            case 'next_ayah':
            case 'prev_ayah':
                return (
                    <MCQQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        onAnswer={onAnswer}
                        isSubmitting={isSubmitting}
                        result={lastResult}
                    />
                );
            case 'complete':
                return (
                    <CompleteQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        onAnswer={onAnswer}
                        isSubmitting={isSubmitting}
                        result={lastResult}
                    />
                );
            case 'ordering':
                return (
                    <OrderingQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        onAnswer={onAnswer}
                        isSubmitting={isSubmitting}
                        result={lastResult}
                    />
                );
            default:
                // An unknown question type must not leave the user on a blank card.
                return (
                    <div className="space-y-6 text-center">
                        <h3 className="font-display text-[22px] font-bold leading-relaxed text-ink">
                            {currentQuestion.question}
                        </h3>
                        <p className="body-sm text-ink-2">نوع هذا السؤال غير مدعوم في هذا الإصدار.</p>
                        <button onClick={onNext} className="btn btn-primary w-full font-ui">
                            تخطي السؤال
                        </button>
                    </div>
                );
        }
    };

    return (
        <div className="card w-full overflow-hidden p-0">
            <div className="h-1 w-full bg-paper-soft">
                <div
                    className={`h-full transition-[width] duration-300 ease-out ${
                        lastResult ? (lastResult.correct ? 'bg-sage' : 'bg-tomato') : 'bg-pine'
                    }`}
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="p-6 md:p-8">
                <div className="mb-8 flex items-center justify-between">
                    <span className="font-mono text-[11px] tracking-[0.14em] text-ink-3">
                        QUESTION {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}
                    </span>
                    <span className="caption tnum">
                        {currentIndex + 1} من {questions.length}
                    </span>
                </div>

                <div className="min-h-[280px]">{renderQuestion()}</div>

                {lastResult && (
                    <div className="mt-8 flex justify-end border-t border-hairline pt-6">
                        <button onClick={onNext} className="btn btn-primary gap-2 font-ui">
                            {currentIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0l6-6m-6 6l6 6" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
