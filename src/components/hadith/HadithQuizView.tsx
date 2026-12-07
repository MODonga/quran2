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
            <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl p-12 text-center animate-pulse font-ui text-gray-400 dark:text-gray-500">
                جاري تحميل الأسئلة...
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl p-12 text-center font-ui text-gray-500 dark:text-gray-400">
                لا توجد أسئلة متاحة لهذه الجلسة.
            </div>
        );
    }

    const hasOptions = Array.isArray(currentQuestion.options) && currentQuestion.options.length > 0;

    return (
        <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-700">
                <div
                    className={`h-full transition-all duration-300 ease-out ${
                        lastResult ? (lastResult.correct ? 'bg-green-500' : 'bg-red-500') : 'bg-primary'
                    }`}
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="p-6 md:p-8">
                <div className="flex justify-between items-center mb-8">
                    <span className="text-sm font-ui text-gray-500 dark:text-gray-400">
                        سؤال {currentIndex + 1} من {questions.length}
                    </span>
                </div>

                <div className="min-h-[300px]">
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
                            <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white">
                                {currentQuestion.prompt}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-ui">
                                نوع هذا السؤال غير مدعوم في هذا الإصدار.
                            </p>
                            <button
                                onClick={onNext}
                                className="w-full py-4 rounded-xl font-bold font-ui bg-gray-900 text-white hover:bg-gray-800 transition-colors"
                            >
                                تخطي السؤال
                            </button>
                        </div>
                    )}
                </div>

                {lastResult && (
                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                        <button
                            onClick={onNext}
                            className="px-8 py-3 bg-gray-900 text-white rounded-lg font-bold font-ui hover:bg-gray-800 transition-colors flex items-center gap-2"
                        >
                            {currentIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}
                            <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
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
        const baseClass =
            'w-full p-4 rounded-lg border-2 text-right transition-all duration-200 flex items-center justify-between ';

        if (result) {
            if (question.options[index]?.correct) {
                return baseClass + 'bg-green-50 dark:bg-green-900/10 border-green-500 text-green-700 dark:text-emerald-400';
            }
            if (index === selectedOption && !result.correct) {
                return baseClass + 'bg-red-50 dark:bg-red-900/10 border-red-500 text-red-700 dark:text-red-400';
            }
            return baseClass + 'border-gray-200 dark:border-gray-700 opacity-50';
        }

        if (selectedOption === index) {
            return baseClass + 'border-primary bg-primary/5 dark:bg-primary/10 text-primary';
        }

        return (
            baseClass +
            'border-gray-200 dark:border-gray-700 hover:border-primary/50 dark:hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 transition-colors'
        );
    };

    return (
        <div className="space-y-6">
            <h3
                className="text-xl font-bold font-ui text-gray-900 dark:text-white mb-6 transition-colors"
                style={{ lineHeight: 1.5 }}
            >
                {question.prompt}
            </h3>

            <div className="space-y-3">
                {question.options.map((option: HadithOption, index: number) => (
                    <button
                        key={index}
                        onClick={() => !result && setSelectedOption(index)}
                        disabled={isSubmitting || Boolean(result)}
                        className={getOptionClass(index)}
                    >
                        <span className="font-hadith text-lg">{option.text}</span>
                        {selectedOption === index && !result && <div className="w-4 h-4 rounded-full bg-primary" />}
                        {result && option.correct && <span className="text-green-600 dark:text-emerald-400">✅</span>}
                        {result && index === selectedOption && !result.correct && (
                            <span className="text-red-600 dark:text-red-400">❌</span>
                        )}
                    </button>
                ))}
            </div>

            {result && <AnswerFeedback result={result} />}

            {!result && (
                <button
                    onClick={handleSubmit}
                    disabled={selectedOption === null || isSubmitting}
                    className={`w-full py-4 rounded-xl font-bold font-ui text-white mt-8 transition-all active:scale-[0.98] shadow-sm ${
                        selectedOption === null || isSubmitting
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                            : 'bg-primary hover:bg-emerald-700 shadow-emerald-200 dark:shadow-none'
                    }`}
                >
                    {isSubmitting ? 'جاري التحقق...' : 'تأكيد الإجابة'}
                </button>
            )}
        </div>
    );
}
