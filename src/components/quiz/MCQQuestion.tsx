'use client';

import { useState } from 'react';

import type { QuizOption, QuizQuestion } from '@/lib/session.api';
import { isCorrectOption, optionAyahId, optionText } from '@/lib/quiz';
import type { AnswerResult } from '@/lib/session.api';
import AnswerFeedback from './AnswerFeedback';

interface MCQQuestionProps {
    question: QuizQuestion;
    /** Sends the chosen option's ayah id (or its index for legacy string options). */
    onAnswer: (answer: number) => void;
    isSubmitting: boolean;
    result: AnswerResult | null;
}

export default function MCQQuestion({ question, onAnswer, isSubmitting, result }: MCQQuestionProps) {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);

    const handleSubmit = () => {
        if (selectedOption === null) return;
        const option = question.options?.[selectedOption];
        if (option === undefined) return;
        onAnswer(optionAyahId(option) ?? selectedOption);
    };

    const correctOption = (index: number) => isCorrectOption(question, index, result?.correctAnswer);

    const getOptionClass = (index: number) => {
        const baseClass =
            'w-full p-4 rounded-lg border-2 text-right transition-all duration-200 flex items-center justify-between ';

        if (result) {
            if (correctOption(index)) {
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
                {question.question}
            </h3>

            <div className="space-y-3">
                {question.options?.map((option: string | QuizOption, index: number) => (
                    <button
                        key={index}
                        onClick={() => !result && setSelectedOption(index)}
                        disabled={isSubmitting || Boolean(result)}
                        className={getOptionClass(index)}
                    >
                        <span className="font-quran text-lg">{optionText(option)}</span>
                        {selectedOption === index && !result && <div className="w-4 h-4 rounded-full bg-primary" />}
                        {result && correctOption(index) && (
                            <span className="text-green-600 dark:text-emerald-400">✅</span>
                        )}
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
                    {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-current" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                />
                            </svg>
                            جاري التحقق...
                        </span>
                    ) : (
                        'تأكيد الإجابة'
                    )}
                </button>
            )}
        </div>
    );
}
