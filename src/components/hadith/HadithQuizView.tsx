'use client';

import { useState } from 'react';

import type { HadithAnswer, HadithOption, HadithQuestion } from '@/lib/hadith.api';
import AnswerFeedback from '@/components/quiz/AnswerFeedback';

interface HadithQuizViewProps {
    questions: HadithQuestion[];
    currentIndex: number;
    onAnswer: (answer: HadithAnswer) => void;
    isSubmitting: boolean;
    lastResult: { correct: boolean; feedback?: string } | null;
    onNext: () => void;
    loading?: boolean;
}

export default function HadithQuizView({
    questions,
    currentIndex,
    onAnswer,
    isSubmitting,
    lastResult,
    onNext,
    loading = false,
}: HadithQuizViewProps) {
    const currentQuestion = questions[currentIndex];
    const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

    if (loading && questions.length === 0) {
        return (
            <div className="card w-full space-y-4">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-6 w-2/3" />
                <div className="skeleton h-14 w-full" />
                <div className="skeleton h-14 w-full" />
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="card w-full text-center">
                <h2 className="h2 mb-3">لا توجد أسئلة لهذه الجلسة</h2>
                <p className="body-sm text-ink-2">ارجع إلى لوحة الأحاديث وابدأ جلسة جديدة.</p>
            </div>
        );
    }

    const hasOptions = Array.isArray(currentQuestion.options) && currentQuestion.options.length > 0;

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
                    <span className="caption tnum">{currentIndex + 1} من {questions.length}</span>
                </div>

                <div className="min-h-[280px]">
                    {hasOptions ? (
                        <HadithMCQQuestion
                            key={currentIndex}
                            question={currentQuestion}
                            onAnswer={onAnswer}
                            isSubmitting={isSubmitting}
                            result={lastResult}
                        />
                    ) : (
                        // Types without options (e.g. `completion`) have no UI yet; never strand the user.
                        <div className="space-y-6 text-center">
                            <h3 className="font-display text-[22px] font-bold leading-relaxed text-ink">
                                {currentQuestion.prompt}
                            </h3>
                            <p className="body-sm text-ink-2">نوع هذا السؤال غير مدعوم في هذا الإصدار.</p>
                            <button onClick={onNext} className="btn btn-primary w-full font-ui">
                                تخطي السؤال
                            </button>
                        </div>
                    )}
                </div>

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

interface HadithMCQQuestionProps {
    question: HadithQuestion;
    onAnswer: (answer: HadithAnswer) => void;
    isSubmitting: boolean;
    result: { correct: boolean; feedback?: string } | null;
}

function HadithMCQQuestion({ question, onAnswer, isSubmitting, result }: HadithMCQQuestionProps) {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);

    const handleSubmit = () => {
        if (selectedOption === null) return;
        const option = question.options[selectedOption];
        onAnswer({ correct: Boolean(option?.correct) });
    };

    const getOptionClass = (index: number) => {
        const base =
            'flex w-full items-center justify-between gap-4 rounded-[12px] border px-4 py-4 text-start transition-colors duration-200 ';

        if (result) {
            if (question.options[index]?.correct) {
                return base + 'border-[rgba(161,181,139,0.8)] bg-[rgba(161,181,139,0.18)] text-ink';
            }
            if (index === selectedOption && !result.correct) {
                return base + 'border-[rgba(214,47,46,0.6)] bg-[rgba(214,47,46,0.08)] text-ink';
            }
            return base + 'border-hairline text-ink-3';
        }

        if (selectedOption === index) {
            return base + 'border-pine bg-pine-tint text-ink';
        }

        return base + 'border-hairline-strong text-ink hover:border-pine hover:bg-paper-soft';
    };

    return (
        <div className="space-y-6">
            <h3 className="font-display text-[22px] font-bold leading-relaxed text-ink md:text-[24px]">
                {question.prompt}
            </h3>

            <div className="space-y-3">
                {question.options.map((option: HadithOption, index: number) => (
                    <button
                        key={index}
                        onClick={() => !result && setSelectedOption(index)}
                        disabled={isSubmitting || Boolean(result)}
                        aria-pressed={selectedOption === index}
                        className={getOptionClass(index)}
                    >
                        <span className="font-display text-[19px] leading-[1.9]">{option.text}</span>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                            {result && option.correct && (
                                <svg className="h-5 w-5 text-sage-ink" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                            {result && index === selectedOption && !result.correct && (
                                <svg className="h-5 w-5 text-tomato" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            )}
                            {!result && (
                                <span
                                    className={`block h-4 w-4 rounded-full border ${
                                        selectedOption === index ? 'border-pine bg-pine' : 'border-hairline-strong'
                                    }`}
                                />
                            )}
                        </span>
                    </button>
                ))}
            </div>

            {result && <AnswerFeedback result={result} />}

            {!result && (
                <button
                    onClick={handleSubmit}
                    disabled={selectedOption === null || isSubmitting}
                    className="btn btn-primary mt-4 w-full font-ui"
                >
                    {isSubmitting ? 'جاري التحقق…' : 'تأكيد الإجابة'}
                </button>
            )}
        </div>
    );
}
