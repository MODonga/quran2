'use client';

import { useState } from 'react';

import type { AnswerResult, QuizQuestion } from '@/lib/session.api';
import AnswerFeedback from './AnswerFeedback';

interface CompleteQuestionProps {
    question: QuizQuestion;
    /** Sends the typed completion text. */
    onAnswer: (answer: string) => void;
    isSubmitting: boolean;
    result: AnswerResult | null;
}

export default function CompleteQuestion({ question, onAnswer, isSubmitting, result }: CompleteQuestionProps) {
    const [answer, setAnswer] = useState('');
    const trimmed = answer.trim();

    return (
        <div className="space-y-6">
            <h3 className="font-display text-[22px] font-bold leading-relaxed text-ink md:text-[24px]">
                {question.question}
            </h3>

            <textarea
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                readOnly={Boolean(result)}
                rows={4}
                placeholder="اكتب تكملة الآية هنا…"
                className="input h-auto min-h-[132px] resize-y py-4 quran-text text-[20px] leading-[1.9]"
            />

            {result && <AnswerFeedback result={result} />}

            {!result && (
                <button
                    onClick={() => onAnswer(trimmed)}
                    disabled={!trimmed || isSubmitting}
                    className="btn btn-primary w-full font-ui"
                >
                    {isSubmitting ? 'جاري التحقق…' : 'تأكيد الإجابة'}
                </button>
            )}
        </div>
    );
}
