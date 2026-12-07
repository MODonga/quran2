import type { AnswerResult } from '@/lib/session.api';

interface AnswerFeedbackProps {
    result: AnswerResult;
}

export default function AnswerFeedback({ result }: AnswerFeedbackProps) {
    return (
        <div
            className={`mt-8 p-4 rounded-xl border flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                result.correct
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            }`}
        >
            <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-xl text-white ${
                    result.correct ? 'bg-green-500' : 'bg-red-500'
                }`}
            >
                {result.correct ? '✓' : '✕'}
            </div>
            <div>
                <h4
                    className={`font-bold font-ui ${
                        result.correct ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'
                    }`}
                >
                    {result.correct ? 'إجابة صحيحة!' : 'إجابة خاطئة'}
                </h4>
                {result.feedback && <p className="text-sm opacity-90 font-ui mt-0.5">{result.feedback}</p>}
            </div>
        </div>
    );
}
