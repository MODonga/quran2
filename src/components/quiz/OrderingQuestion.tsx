'use client';

import { useState } from 'react';

import type { AnswerResult, QuizOption, QuizQuestion } from '@/lib/session.api';
import { optionText, orderingAnswer } from '@/lib/quiz';
import AnswerFeedback from './AnswerFeedback';

interface OrderingQuestionProps {
    question: QuizQuestion;
    /** Sends the chosen order as ayah ids (or option indexes for legacy payloads). */
    onAnswer: (answer: number[]) => void;
    isSubmitting: boolean;
    result: AnswerResult | null;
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
            <h3 className="font-display text-[22px] font-bold leading-relaxed text-ink md:text-[24px]">
                {question.question}
            </h3>
            <p className="body-sm text-ink-2">اضغط على الآيات بالترتيب الصحيح.</p>

            <div className="space-y-3">
                {options.map((option: string | QuizOption, index: number) => {
                    const position = order.indexOf(index);
                    const chosen = position !== -1;
                    return (
                        <button
                            key={index}
                            onClick={() => toggle(index)}
                            disabled={isSubmitting || Boolean(result)}
                            aria-pressed={chosen}
                            className={`flex w-full items-center justify-between gap-4 rounded-[12px] border px-4 py-4 text-start transition-colors duration-200 ${
                                chosen
                                    ? 'border-pine bg-pine-tint text-ink'
                                    : 'border-hairline-strong text-ink hover:border-pine hover:bg-paper-soft'
                            }`}
                        >
                            <span className="quran-text text-[20px] leading-[1.9]">{optionText(option)}</span>
                            {chosen && (
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pine font-mono text-[12px] tnum text-[#FFFEF8]">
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
                        className="btn btn-secondary font-ui"
                    >
                        إعادة الترتيب
                    </button>
                    <button
                        onClick={() => onAnswer(orderingAnswer(options, order))}
                        disabled={!complete || isSubmitting}
                        className="btn btn-primary flex-1 font-ui"
                    >
                        {isSubmitting ? 'جاري التحقق…' : 'تأكيد الترتيب'}
                    </button>
                </div>
            )}
        </div>
    );
}
