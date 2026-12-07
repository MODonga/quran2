'use client';

import { useState } from 'react';

import type { QuizOption, QuizQuestion } from '@/lib/session.api';
import { optionText, orderingAnswer } from '@/lib/quiz';
import AnswerFeedback from './AnswerFeedback';

interface OrderingQuestionProps {
    question: QuizQuestion;
    /** Sends the chosen order as ayah ids (or option indexes for legacy payloads). */
    onAnswer: (answer: number[]) => void;
    isSubmitting: boolean;
    result: { correct: boolean; feedback?: string } | null;
}

export default function OrderingQuestion({ question, onAnswer, isSubmitting, result }: OrderingQuestionProps) {
    const options = question.options ?? [];
    const [order, setOrder] = useState<number[]>([]);

    const toggle = (index: number) => {
        if (result) return;
        setOrder((current) =>
            current.includes(index) ? current.filter((item) => item !== index) : [...current, index]
        );
    };

    const complete = order.length === options.length && options.length > 0;

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white" style={{ lineHeight: 1.5 }}>
                {question.question}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-ui">اضغط على الآيات بالترتيب الصحيح.</p>

            <div className="space-y-3">
                {options.map((option: string | QuizOption, index: number) => {
                    const position = order.indexOf(index);
                    return (
                        <button
                            key={index}
                            onClick={() => toggle(index)}
                            disabled={isSubmitting || Boolean(result)}
                            className={`w-full p-4 rounded-lg border-2 text-right transition-all duration-200 flex items-center justify-between gap-3 ${
                                position !== -1
                                    ? 'border-primary bg-primary/5 text-primary'
                                    : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-primary/50'
                            }`}
                        >
                            <span className="font-quran text-lg">{optionText(option)}</span>
                            {position !== -1 && (
                                <span className="w-7 h-7 shrink-0 rounded-full bg-primary text-white text-sm flex items-center justify-center">
                                    {position + 1}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {result && <AnswerFeedback result={result} />}

            {!result && (
                <div className="flex gap-3">
                    <button
                        onClick={() => setOrder([])}
                        disabled={order.length === 0}
                        className="px-6 py-4 rounded-xl font-bold font-ui text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 disabled:opacity-50"
                    >
                        إعادة الترتيب
                    </button>
                    <button
                        onClick={() => onAnswer(orderingAnswer(options, order))}
                        disabled={!complete || isSubmitting}
                        className={`flex-1 py-4 rounded-xl font-bold font-ui text-white transition-all active:scale-[0.98] ${
                            !complete || isSubmitting
                                ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                                : 'bg-primary hover:bg-emerald-700'
                        }`}
                    >
                        {isSubmitting ? 'جاري التحقق...' : 'تأكيد الترتيب'}
                    </button>
                </div>
            )}
        </div>
    );
}
