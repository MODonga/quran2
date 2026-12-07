'use client';

import { useState } from 'react';

import type { QuizQuestion } from '@/lib/session.api';
import AnswerFeedback from './AnswerFeedback';

interface CompleteQuestionProps {
    question: QuizQuestion;
    /** Sends the typed completion text. */
    onAnswer: (answer: string) => void;
    isSubmitting: boolean;
    result: { correct: boolean; feedback?: string } | null;
}

export default function CompleteQuestion({ question, onAnswer, isSubmitting, result }: CompleteQuestionProps) {
    const [answer, setAnswer] = useState('');
    const trimmed = answer.trim();

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white" style={{ lineHeight: 1.5 }}>
                {question.question}
            </h3>

            <textarea
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                readOnly={Boolean(result)}
                rows={4}
                placeholder="اكتب تكملة الآية هنا..."
                className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 font-quran text-lg text-gray-900 dark:text-white outline-none focus:border-primary transition-colors"
            />

            {result && <AnswerFeedback result={result} />}

            {!result && (
                <button
                    onClick={() => onAnswer(trimmed)}
                    disabled={!trimmed || isSubmitting}
                    className={`w-full py-4 rounded-xl font-bold font-ui text-white transition-all active:scale-[0.98] shadow-sm ${
                        !trimmed || isSubmitting
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                            : 'bg-primary hover:bg-emerald-700'
                    }`}
                >
                    {isSubmitting ? 'جاري التحقق...' : 'تأكيد الإجابة'}
                </button>
            )}
        </div>
    );
}
