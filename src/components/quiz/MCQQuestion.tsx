import { useState } from 'react';
import { QuizQuestion } from '@/lib/session.api';

interface MCQQuestionProps {
    question: QuizQuestion;
    onAnswer: (answer: number) => void; // Now submits ayah_id
    isSubmitting: boolean;
    result: { correct: boolean; feedback?: string } | null;
}

export default function MCQQuestion({ question, onAnswer, isSubmitting, result }: MCQQuestionProps) {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);

    const handleSubmit = () => {
        if (selectedOption !== null) {
            // Extract ayah_id from the selected option object
            const option = question.options?.[selectedOption];
            if (option && typeof option === 'object' && 'ayah_id' in option) {
                onAnswer(option.ayah_id);
            } else {
                // Fallback: send index for backward compatibility
                onAnswer(selectedOption);
            }
        }
    };

    // Helper to get text from option (handles both old string format and new object format)
    const getOptionText = (option: any): string => {
        if (typeof option === 'string') return option;
        if (option && typeof option === 'object' && 'text' in option) return option.text;
        return '';
    };

    const getOptionClass = (index: number) => {
        let baseClass = "w-full p-4 rounded-lg border-2 text-right transition-all duration-200 flex items-center justify-between ";

        if (result) {
            // Show result state
            if (index === question.correct_option) {
                return baseClass + "bg-green-50 dark:bg-green-900/10 border-green-500 text-green-700 dark:text-emerald-400";
            }
            if (index === selectedOption && !result.correct) {
                return baseClass + "bg-red-50 dark:bg-red-900/10 border-red-500 text-red-700 dark:text-red-400";
            }
            return baseClass + "border-gray-200 dark:border-gray-700 opacity-50";
        }

        if (selectedOption === index) {
            return baseClass + "border-primary bg-primary/5 dark:bg-primary/10 text-primary";
        }

        return baseClass + "border-gray-200 dark:border-gray-700 hover:border-primary/50 dark:hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 transition-colors";
    };

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold font-ui text-gray-900 dark:text-white mb-6 transition-colors" style={{ lineHeight: 1.5 }}>
                {question.question}
            </h3>

            <div className="space-y-3">
                {question.options?.map((option, index) => (
                    <button
                        key={index}
                        onClick={() => !result && setSelectedOption(index)}
                        disabled={isSubmitting || !!result}
                        className={getOptionClass(index)}
                    >
                        <span className="font-quran text-lg">{getOptionText(option)}</span>
                        {selectedOption === index && !result && (
                            <div className="w-4 h-4 rounded-full bg-primary"></div>
                        )}
                        {result && index === question.correct_option && (
                            <span className="text-green-600 dark:text-emerald-400">✅</span>
                        )}
                        {result && index === selectedOption && !result.correct && (
                            <span className="text-red-600 dark:text-red-400">❌</span>
                        )}
                    </button>
                ))}
            </div>

            {result && (
                <div className={`mt-8 p-4 rounded-xl border flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${result.correct ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${result.correct ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                        {result.correct ? '✓' : '✕'}
                    </div>
                    <div>
                        <h4 className={`font-bold font-ui ${result.correct ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                            {result.correct ? 'إجابة صحيحة!' : 'إجابة خاطئة'}
                        </h4>
                        {result.feedback && (
                            <p className="text-sm opacity-90 font-ui mt-0.5">{result.feedback}</p>
                        )}
                    </div>
                </div>
            )}

            {!result && (
                <button
                    onClick={handleSubmit}
                    disabled={selectedOption === null || isSubmitting}
                    className={`w-full py-4 rounded-xl font-bold font-ui text-white mt-8 transition-all active:scale-[0.98] shadow-sm
            ${selectedOption === null || isSubmitting ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed' : 'bg-primary hover:bg-emerald-700 shadow-emerald-200 dark:shadow-none'}
          `}
                >
                    {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-current" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            جاري التحقق...
                        </span>
                    ) : 'تأكيد الإجابة'}
                </button>
            )}
        </div>
    );
}
