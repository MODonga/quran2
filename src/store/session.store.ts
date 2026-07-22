import { create } from 'zustand';
import { sessionApi, Ayah, StartSessionResponse, QuizQuestion } from '@/lib/session.api';

type SessionStatus = 'idle' | 'loading' | 'viewing' | 'quizzing' | 'result' | 'redirect_review' | 'review_quizzing';

interface SessionState {
    currentAyah: Ayah | null;
    status: SessionStatus;
    mode: 'new' | 'review' | null; // Added mode
    isLoading: boolean;
    error: string | null;

    // Quiz State
    questions: QuizQuestion[];
    currentQuestionIndex: number;
    isSubmittingAnswer: boolean;
    lastAnswerResult: { correct: boolean; feedback?: string } | null;
    score: number;
    quizSuccess: boolean;

    initSession: () => Promise<void>;

    // Quiz Actions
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
                // Start review quiz directly without redirecting
                set({ mode: 'review', isLoading: true, error: null });
                try {
                    const questions = await sessionApi.generateQuiz(15, undefined, 'review');
                    set({
                        status: 'quizzing',
                        questions,
                        currentQuestionIndex: 0,
                        score: 0,
                        lastAnswerResult: null,
                        isLoading: false
                    });
                } catch (quizError: any) {
                    set({
                        error: quizError.response?.data?.message || 'فشل في تحميل مراجعة الآيات',
                        isLoading: false,
                        status: 'idle'
                    });
                }
            } else if ((response.status === 'new_ayah_unlocked' || response.status === 'viewing') && response.next_ayah) {
                set({
                    status: 'viewing',
                    currentAyah: response.next_ayah,
                    mode: response.mode || 'new', // Store mode
                    isLoading: false
                });
            } else {
                set({ error: 'استجابة غير متوقعة من الخادم', isLoading: false, status: 'idle' });
            }
        } catch (error: any) {
            console.error('Failed to init session', error);
            set({
                error: error.response?.data?.message || 'فشل في بدء الجلسة',
                isLoading: false,
                status: 'idle'
            });
        }
    },

    startQuiz: async () => {
        const { currentAyah } = get();

        // Validate currentAyah exists
        if (!currentAyah || !currentAyah.ayah_id) {
            set({
                error: 'خطأ: لم يتم تحديد الآية. يرجى إعادة تحميل الصفحة.',
                isLoading: false,
                status: 'viewing'
            });
            return;
        }

        set({ isLoading: true, error: null });
        try {
            // Pass the current ayah ID to ensure quiz tests this specific ayah
            // Pass mode to allow backend to customize quiz generation (e.g. strictness)
            const { mode } = get();
            const questions = await sessionApi.generateQuiz(15, currentAyah.ayah_id, mode || undefined);
            set({
                status: 'quizzing',
                questions,
                currentQuestionIndex: 0,
                score: 0,
                lastAnswerResult: null,
                isLoading: false
            });
        } catch (error: any) {
            const errorMessage = error.response?.data?.message ||
                error.response?.data?.errors?.target_ayah_id?.[0] ||
                'فشل في توليد الاختبار';
            set({ error: errorMessage, isLoading: false, status: 'viewing' });
        }
    },

    submitAnswer: async (answer: string | number | number[]) => {
        const { questions, currentQuestionIndex, score } = get();
        const currentQuestion = questions[currentQuestionIndex];

        if (!currentQuestion) return;

        set({ isSubmittingAnswer: true });

        try {
            const result = await sessionApi.submitAnswer(currentQuestion.id, answer);

            set({
                isSubmittingAnswer: false,
                lastAnswerResult: { correct: result.correct, feedback: result.feedback },
                score: result.correct ? score + 1 : score
            });

        } catch (error: any) {
            set({ isSubmittingAnswer: false, error: 'فشل في إرسال الإجابة' });
        }
    },

    nextQuestion: () => {
        const { questions, currentQuestionIndex } = get();

        if (currentQuestionIndex < questions.length - 1) {
            set({
                currentQuestionIndex: currentQuestionIndex + 1,
                lastAnswerResult: null
            });
        } else {
            // Quiz Finished
            get().submitQuizSuccess();
        }
    },

    submitQuizSuccess: async () => {
        const { score, questions, currentAyah, mode } = get();
        const percentage = questions.length > 0 ? (score / questions.length) * 100 : 0;
        const success = percentage >= 80;

        set({ isLoading: true });

        try {
            if (mode !== 'review' && success && currentAyah) {
                // Only confirm new ayahs; review answers are already tracked per-question
                await sessionApi.confirmAyah(currentAyah.ayah_id);
            }

            set({
                status: 'result',
                quizSuccess: success,
                isLoading: false
            });
        } catch (error: any) {
            set({ error: mode === 'review' ? 'فشل في تسجيل المراجعة' : 'فشل في تأكيد الحفظ', isLoading: false });
        }
    },

    retryQuiz: () => {
        set({
            status: 'viewing',
            questions: [],
            currentQuestionIndex: 0,
            score: 0,
            lastAnswerResult: null,
            quizSuccess: false
        });
    },

    continueSession: async () => {
        await get().initSession();
    },

    resetSession: () => {
        set({
            currentAyah: null,
            status: 'idle',
            error: null,
            isLoading: false,
            questions: [],
            lastAnswerResult: null,
            score: 0,
            quizSuccess: false
        });
    }
}));
