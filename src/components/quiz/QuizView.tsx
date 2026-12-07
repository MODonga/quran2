'use client';

import type { QuizAnswer, QuizQuestion } from '@/lib/session.api';
import CompleteQuestion from './CompleteQuestion';
import MCQQuestion from './MCQQuestion';
import OrderingQuestion from './OrderingQuestion';

interface QuizViewProps {
    questions: QuizQuestion[];
    currentIndex: number;
    onAnswer: (answer: QuizAnswer) => void;
    isSubmitting: boolean;
    lastResult: { correct: boolean; feedback?: string } | null;
    onNext: () => void;
    loading?: boolean;
}

export default function QuizView({
    questions,
    currentIndex,
    onAnswer,
    isSubmitting,
    lastResult,
    onNext,
    loading = false,
}: QuizViewProps) {
    const currentQuestion = questions[currentIndex];
    const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

    if (loading && questions.length === 0) {
        return (
            <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl p-12 text-center animate-pulse font-ui text-gray-400 dark:text-gray-500">
                جاري تحميل الأسئلة...
            </div>
        );
    }

    if (!currentQuestion) {
        return (
            <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl p-12 text-center font-ui text-gray-500 dark:text-gray-400">
                لا توجد أسئلة متاحة لهذه الجلسة.
            </div>
        );
    }

    const renderQuestion = () => {
        switch (currentQuestion.type) {
            case 'mcq':
            case 'next_ayah':
            case 'prev_ayah':
                return (
                    <MCQQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        onAnswer={onAnswer}
                        isSubmitting={isSubmitting}
                        result={lastResult}
                    />
                );
            case 'complete':
                return (
                    <CompleteQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        onAnswer={onAnswer}
                        isSubmitting={isSubmitting}
                        result={lastResult}
                    />
                );
            case 'ordering':
                return (
                    <OrderingQuestion
                        key={currentQuestion.id}
                        question={currentQuestion}
                        onAnswer={onAnswer}
                        isSubmitting={isSubmitting}
                        result={lastResult}
                    />
                );
            default:
                // An unknown question type must not leave the user on a blank card.
                return (
                    <div className="space-y-6 text-center">
                        <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white">
                            {currentQuestion.question}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-ui">
                            نوع هذا السؤال غير مدعوم في هذا الإصدار.
                        </p>
                        <button
                            onClick={onNext}
                            className="w-full py-4 rounded-xl font-bold font-ui bg-gray-900 text-white hover:bg-gray-800 transition-colors"
                        >
                            تخطي السؤال
                        </button>
                    </div>
                );
        }
    };

    return (
        <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-700">
                <div
                    className={`h-full transition-all duration-300 ease-out ${
                        lastResult ? (lastResult.correct ? 'bg-green-500' : 'bg-red-500') : 'bg-primary'
                    }`}
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="p-6 md:p-8">
                <div className="flex justify-between items-center mb-8">
                    <span className="text-sm font-ui text-gray-500 dark:text-gray-400">
                        سؤال {currentIndex + 1} من {questions.length}
                    </span>
                </div>

                <div className="min-h-[300px]">{renderQuestion()}</div>

                {lastResult && (
                    <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                        <button
                            onClick={onNext}
                            className="px-8 py-3 bg-gray-900 text-white rounded-lg font-bold font-ui hover:bg-gray-800 transition-colors flex items-center gap-2"
                        >
                            {currentIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}
                            <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
