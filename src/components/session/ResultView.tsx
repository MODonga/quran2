'use client';

import { useRouter } from 'next/navigation';

import { useSessionStore } from '@/store/session.store';
import { percentage } from '@/lib/quiz';

export default function ResultView() {
    const router = useRouter();
    const { score, questions, quizSuccess, retryQuiz, continueSession, isLoading, currentAyah } = useSessionStore();
    const result = percentage(score, questions.length);

    return (
        <div className="w-full">
            <div className="card hero-card text-center">
                <span className={`chip mb-6 ${quizSuccess ? 'chip-sage' : 'chip-tomato'}`}>
                    {quizSuccess ? 'تم الحفظ' : 'يحتاج مراجعة'}
                </span>

                <h1 className="h1 mb-3">
                    {quizSuccess ? 'ثبتت الآية' : 'الآية تحتاج جولة أخرى'}
                </h1>

                <p className="body-sm mx-auto mb-10 max-w-[46ch] text-ink-2">
                    {quizSuccess
                        ? `أتممت آية ${currentAyah?.ayah_number ?? ''} من سورة ${currentAyah?.surah_name ?? ''}. ستُعاد عليك في موعدها القادم.`
                        : 'النتيجة أقل من 80%. أعد الاختبار قبل أن تنتقل.'}
                </p>

                <div className="mx-auto mb-10 grid max-w-sm grid-cols-2 divide-x divide-[var(--hairline)] rtl:divide-x-reverse">
                    <div className="px-4">
                        <div className="font-display text-[44px] font-bold leading-none tnum text-ink">{result}%</div>
                        <div className="caption mt-2">نسبة النجاح</div>
                    </div>
                    <div className="px-4">
                        <div className="font-display text-[44px] font-bold leading-none tnum text-ink">
                            {score}/{questions.length}
                        </div>
                        <div className="caption mt-2">إجابات صحيحة</div>
                    </div>
                </div>

                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                    {quizSuccess ? (
                        <button
                            onClick={() => void continueSession()}
                            disabled={isLoading}
                            className="btn btn-primary font-ui"
                        >
                            {isLoading ? 'جاري التحميل…' : 'الآية التالية'}
                        </button>
                    ) : (
                        <button onClick={retryQuiz} className="btn btn-primary font-ui">
                            إعادة الاختبار
                        </button>
                    )}

                    <button
                        onClick={() => router.push('/quran/dashboard')}
                        className="btn btn-secondary font-ui"
                    >
                        العودة للوحة التحكم
                    </button>
                </div>
            </div>
        </div>
    );
}
