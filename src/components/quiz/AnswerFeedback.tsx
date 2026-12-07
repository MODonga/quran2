import type { AnswerResult } from '@/lib/session.api';

interface AnswerFeedbackProps {
    result: AnswerResult;
}

export default function AnswerFeedback({ result }: AnswerFeedbackProps) {
    return (
        <div
            role="status"
            className={`mt-6 flex items-start gap-3 rounded-[12px] border px-4 py-3 ${
                result.correct
                    ? 'border-[rgba(161,181,139,0.55)] bg-[rgba(161,181,139,0.16)]'
                    : 'border-[rgba(214,47,46,0.45)] bg-[rgba(214,47,46,0.08)]'
            }`}
        >
            <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    result.correct ? 'bg-sage text-[#0B0D14]' : 'bg-tomato text-[#FFFEF8]'
                }`}
            >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} viewBox="0 0 24 24" aria-hidden>
                    {result.correct ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    )}
                </svg>
            </span>
            <div>
                <p className={`font-ui text-[14px] font-semibold ${result.correct ? 'text-sage-ink' : 'text-tomato'}`}>
                    {result.correct ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                </p>
                {result.feedback && <p className="body-sm mt-1 text-ink-2">{result.feedback}</p>}
            </div>
        </div>
    );
}
