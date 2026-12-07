import { create } from 'zustand';

import { sessionApi, type AnswerResult, type Ayah, type QuizQuestion } from '@/lib/session.api';
import { getErrorMessage, getValidationError } from '@/lib/errorHelper';
import { isQuizPassed } from '@/lib/quiz';

type SessionStatus = 'idle' | 'loading' | 'viewing' | 'quizzing' | 'result';

export type SessionMode = 'new' | 'review';

interface SessionState {
    currentAyah: Ayah | null;
    status: SessionStatus;
    mode: SessionMode | null;
    isLoading: boolean;
    error: string | null;

    // Quiz state
    questions: QuizQuestion[];
    currentQuestionIndex: number;
    isSubmittingAnswer: boolean;
    lastAnswerResult: AnswerResult | null;
    score: number;
    quizSuccess: boolean;

    initSession: () => Promise<void>;
    startQuiz: () => Promise<void>;
    submitAnswer: (answer: string | number | number[]) => Promise<void>;
    nextQuestion: () => void;
    submitQuizSuccess: () => Promise<void>;
    retryQuiz: () => void;
    continueSession: () => Promise<void>;
    resetSession: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
    currentAyah: null,
    status: 'idle',
    mode: null,
    isLoading: false,
    error: null,

    questions: [],
    currentQuestionIndex: 0,
    isSubmittingAnswer: false,
    lastAnswerResult: null,
    score: 0,
    quizSuccess: false,

    initSession: async () => {
        set({ isLoading: true, error: null, status: 'loading', currentAyah: null });
        try {
            const response = await sessionApi.startSession();

            if (response.status === 'review_pending') {
                set({ mode: 'review', isLoading: true, error: null });
                try {
                    const questions = await sessionApi.generateQuiz(15, undefined, 'review');
                    if (questions.length === 0) {
                        set({ error: 'لا توجد أسئلة مراجعة متاحة حالياً. حاول لاحقاً.', isLoading: false, status: 'idle' });
                        return;
                    }
                    set({
                        status: 'quizzing',
                        questions,
                        currentQuestionIndex: 0,
                        score: 0,
                        lastAnswerResult: null,
                        isLoading: false,
                    });
                } catch (quizError) {
                    set({
                        error: getErrorMessage(quizError, 'فشل في تحميل مراجعة الآيات'),
                        isLoading: false,
                        status: 'idle',
                    });
                }
                return;
            }

            if ((response.status === 'new_ayah_unlocked' || response.status === 'viewing') && response.next_ayah) {
                set({
                    status: 'viewing',
                    currentAyah: response.next_ayah,
                    mode: response.mode === 'review' ? 'review' : 'new',
                    isLoading: false,
                });
                return;
            }

            set({ error: 'استجابة غير متوقعة من الخادم', isLoading: false, status: 'idle' });
        } catch (error) {
            set({
                error: getErrorMessage(error, 'فشل في بدء الجلسة'),
                isLoading: false,
                status: 'idle',
            });
        }
    },

    startQuiz: async () => {
        const { currentAyah, mode } = get();

        if (!currentAyah?.ayah_id) {
            set({
                error: 'خطأ: لم يتم تحديد الآية. يرجى إعادة تحميل الصفحة.',
                isLoading: false,
                status: 'viewing',
            });
            return;
        }

        set({ isLoading: true, error: null });
        try {
            const questions = await sessionApi.generateQuiz(15, currentAyah.ayah_id, mode ?? undefined);
            if (questions.length === 0) {
                set({ error: 'لم يتم توليد أي سؤال لهذه الآية. حاول مرة أخرى.', isLoading: false, status: 'viewing' });
                return;
            }
            set({
                status: 'quizzing',
                questions,
                currentQuestionIndex: 0,
                score: 0,
                lastAnswerResult: null,
                isLoading: false,
            });
        } catch (error) {
            const message =
                getValidationError(error, 'target_ayah_id') ?? getErrorMessage(error, 'فشل في توليد الاختبار');
            set({ error: message, isLoading: false, status: 'viewing' });
        }
    },

    submitAnswer: async (answer) => {
        const { questions, currentQuestionIndex, score } = get();
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion) return;

        set({ isSubmittingAnswer: true });
        try {
            const result = await sessionApi.submitAnswer(currentQuestion.id, answer);
            set({
                isSubmittingAnswer: false,
                lastAnswerResult: {
                    correct: result.correct,
                    feedback: result.feedback,
                    correctAnswer: result.correct_answer,
                },
                score: result.correct ? score + 1 : score,
            });
        } catch (error) {
            set({ isSubmittingAnswer: false, error: getErrorMessage(error, 'فشل في إرسال الإجابة') });
        }
    },

    nextQuestion: () => {
        const { questions, currentQuestionIndex } = get();

        if (currentQuestionIndex < questions.length - 1) {
            set({ currentQuestionIndex: currentQuestionIndex + 1, lastAnswerResult: null });
            return;
        }

        void get().submitQuizSuccess();
    },

    submitQuizSuccess: async () => {
        const { score, questions, currentAyah, mode } = get();
        const success = isQuizPassed(score, questions.length);

        set({ isLoading: true });
        try {
            if (mode !== 'review' && success && currentAyah) {
                // Only new ayahs are confirmed here; review answers are scored per question.
                await sessionApi.confirmAyah(currentAyah.ayah_id);
            }
            set({ status: 'result', quizSuccess: success, isLoading: false, error: null });
        } catch (error) {
            set({
                error: getErrorMessage(
                    error,
                    mode === 'review' ? 'فشل في تسجيل المراجعة' : 'فشل في تأكيد الحفظ'
                ),
                isLoading: false,
                status: 'result',
                quizSuccess: false,
            });
        }
    },

    retryQuiz: () => {
        set({
            status: 'viewing',
            questions: [],
            currentQuestionIndex: 0,
            score: 0,
            lastAnswerResult: null,
            quizSuccess: false,
            error: null,
        });
    },

    continueSession: async () => {
        await get().initSession();
    },

    resetSession: () => {
        set({
            currentAyah: null,
            status: 'idle',
            mode: null,
            error: null,
            isLoading: false,
            questions: [],
            currentQuestionIndex: 0,
            isSubmittingAnswer: false,
            lastAnswerResult: null,
            score: 0,
            quizSuccess: false,
        });
    },
}));
