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
        const base =
            'flex w-full items-center justify-between gap-4 rounded-[12px] border px-4 py-4 text-start transition-colors duration-200 ';

        if (result) {
            if (correctOption(index)) {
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
                {question.question}
            </h3>

            <div className="space-y-3">
                {question.options?.map((option: string | QuizOption, index: number) => (
                    <button
                        key={index}
                        onClick={() => !result && setSelectedOption(index)}
                        disabled={isSubmitting || Boolean(result)}
                        aria-pressed={selectedOption === index}
                        className={getOptionClass(index)}
                    >
                        <span className="quran-text text-[20px] leading-[1.9]">{optionText(option)}</span>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                            {result && correctOption(index) && (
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
