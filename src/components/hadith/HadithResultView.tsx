'use client';

import { useRouter } from 'next/navigation';

import type { Hadith } from '@/lib/hadith.api';
import { percentage } from '@/lib/quiz';

interface HadithResultViewProps {
    score: number;
    totalQuestions: number;
    quizSuccess: boolean;
    currentHadith: Hadith | null;
    onRetry: () => void;
    onContinue: () => void;
    isLoading: boolean;
}

export default function HadithResultView({
    score,
    totalQuestions,
    quizSuccess,
    currentHadith,
    onRetry,
    onContinue,
    isLoading,
}: HadithResultViewProps) {
    const router = useRouter();
    const result = percentage(score, totalQuestions);

    return (
        <div className="w-full">
            <div className="card hero-card text-center">
                <span className={`chip mb-6 ${quizSuccess ? 'chip-sage' : 'chip-tomato'}`}>
                    {quizSuccess ? 'تم الحفظ' : 'يحتاج مراجعة'}
                </span>

                <h1 className="h1 mb-3">{quizSuccess ? 'ثبت الحديث' : 'الحديث يحتاج جولة أخرى'}</h1>

                <p className="body-sm mx-auto mb-10 max-w-[46ch] text-ink-2">
                    {quizSuccess
                        ? `أتممت الحديث ${currentHadith?.number_in_book ?? ''} من ${currentHadith?.book?.name ?? ''}.`
                        : 'النتيجة أقل من 80%. أعد الاختبار قبل أن تنتقل.'}
                </p>

                <div className="mx-auto mb-10 grid max-w-sm grid-cols-2 divide-x divide-[var(--hairline)] rtl:divide-x-reverse">
                    <div className="px-4">
                        <div className="font-display text-[44px] font-bold leading-none tnum text-ink">{result}%</div>
                        <div className="caption mt-2">نسبة النجاح</div>
                    </div>
                    <div className="px-4">
                        <div className="font-display text-[44px] font-bold leading-none tnum text-ink">
                            {score}/{totalQuestions}
                        </div>
                        <div className="caption mt-2">إجابات صحيحة</div>
                    </div>
                </div>

                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                    {quizSuccess ? (
                        <button onClick={onContinue} disabled={isLoading} className="btn btn-primary font-ui">
                            {isLoading ? 'جاري التحميل…' : 'الحديث التالي'}
                        </button>
                    ) : (
                        <button onClick={onRetry} className="btn btn-primary font-ui">
                            إعادة الاختبار
                        </button>
                    )}

                    <button
                        onClick={() => router.push('/hadith/dashboard')}
                        className="btn btn-secondary font-ui"
                    >
                        العودة للوحة الأحاديث
                    </button>
                </div>
            </div>
        </div>
    );
}
