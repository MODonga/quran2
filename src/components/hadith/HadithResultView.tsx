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
        <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden text-center transition-colors">
            <div className={`h-2 w-full ${quizSuccess ? 'bg-green-500' : 'bg-red-500'}`} />

            <div className="p-8 md:p-12">
                <div
                    className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-4xl shadow-inner ${
                        quizSuccess
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-emerald-400'
                            : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                    }`}
                >
                    {quizSuccess ? '✅' : '❌'}
                </div>

                <h2 className="text-3xl font-bold font-ui text-gray-900 dark:text-white mb-2">
                    {quizSuccess ? 'تم الحفظ بنجاح!' : 'تحتاج لمراجعة أكثر'}
                </h2>

                <p className="text-gray-500 dark:text-gray-400 font-ui mb-8">
                    {quizSuccess
                        ? `لقد أكملت حفظ الحديث رقم ${currentHadith?.number_in_book ?? ''} من ${currentHadith?.book?.name ?? ''} بنجاح.`
                        : 'درجتك في الاختبار أقل من 80%. عليك مراجعة الحديث والمحاولة مرة أخرى.'}
                </p>

                <div className="flex justify-center items-center gap-8 mb-12">
                    <div>
                        <div className="text-4xl font-bold text-gray-900 dark:text-white">{result}%</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 font-ui uppercase tracking-wider">نسبة النجاح</div>
                    </div>
                    <div className="w-px h-12 bg-gray-100 dark:bg-gray-700" />
                    <div>
                        <div className="text-4xl font-bold text-gray-900 dark:text-white">
                            {score}/{totalQuestions}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 font-ui uppercase tracking-wider">الإجابات الصحيحة</div>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    {quizSuccess ? (
                        <button
                            onClick={onContinue}
                            disabled={isLoading}
                            className="flex-1 px-8 py-4 bg-primary text-white rounded-xl font-bold font-ui hover:bg-emerald-700 transition-all shadow-lg shadow-primary/20"
                        >
                            {isLoading ? 'جاري التحميل...' : 'الحديث التالي'}
                        </button>
                    ) : (
                        <button
                            onClick={onRetry}
                            className="flex-1 px-8 py-4 bg-red-600 text-white rounded-xl font-bold font-ui hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                        >
                            إعادة الاختبار
                        </button>
                    )}

                    <button
                        onClick={() => router.push('/hadith/dashboard')}
                        className="px-8 py-4 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl font-bold font-ui hover:bg-gray-100 dark:hover:bg-gray-600 transition-all"
                    >
                        العودة للرئيسية
                    </button>
                </div>
            </div>
        </div>
    );
}
