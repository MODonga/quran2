import { create } from 'zustand';
import { hadithApi, Hadith, HadithQuestion } from '@/lib/hadith.api';

type SessionStatus = 'idle' | 'loading' | 'viewing' | 'quizzing' | 'result' | 'completed';

interface HadithSessionState {
    currentHadith: Hadith | null;
    status: SessionStatus;
    mode: 'new' | 'review' | null;
    isLoading: boolean;
    error: string | null;
    message: string | null;

    // Quiz State
    questions: HadithQuestion[];
    currentQuestionIndex: number;
    isSubmittingAnswer: boolean;
    lastAnswerResult: { correct: boolean; feedback?: string } | null;
    score: number;
    quizSuccess: boolean;

    initSession: () => Promise<void>;
    startQuiz: () => Promise<void>;
    submitAnswer: (answer: any) => Promise<void>;
    nextQuestion: () => void;
    retryQuiz: () => void;
    continueSession: () => Promise<void>;
    resetSession: () => void;
}

export const useHadithSessionStore = create<HadithSessionState>((set, get) => ({
    currentHadith: null,
    status: 'idle',
    mode: null,
    isLoading: false,
    error: null,
    message: null,

    questions: [],
    currentQuestionIndex: 0,
    isSubmittingAnswer: false,
    lastAnswerResult: null,
    score: 0,
    quizSuccess: false,

    initSession: async () => {
        set({ isLoading: true, error: null, status: 'loading', currentHadith: null });
        try {
            const response = await hadithApi.startSession();

            if (response.status === 'completed') {
                set({ status: 'completed', message: response.message || null, isLoading: false });
            } else if (response.next_hadith) {
                set({
                    status: 'viewing',
                    currentHadith: response.next_hadith,
                    mode: (response.mode as any) || 'new',
                    isLoading: false
                });
            } else {
                set({ error: 'استجابة غير متوقعة من الخادم', isLoading: false, status: 'idle' });
            }
        } catch (error: any) {
            console.error('Failed to init hadith session', error);
            set({
                error: error.response?.data?.message || 'فشل في بدء الجلسة',
                isLoading: false,
                status: 'idle'
            });
        }
    },

    startQuiz: async () => {
        const { currentHadith } = get();
        if (!currentHadith) return;

        set({ isLoading: true, error: null });
        try {
            const questions = await hadithApi.generateQuiz(currentHadith.id);
            set({
                status: 'quizzing',
                questions,
                currentQuestionIndex: 0,
                score: 0,
                lastAnswerResult: null,
                isLoading: false
            });
        } catch (error: any) {
            set({ error: 'فشل في توليد الاختبار', isLoading: false, status: 'viewing' });
        }
    },

    submitAnswer: async (answer: any) => {
        const { questions, currentQuestionIndex, score, currentHadith } = get();
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion || !currentHadith) return;

        set({ isSubmittingAnswer: true });
        try {
            // Logic for Hadith questions: usually they are MCQ with options
            // HadithQuestion options have 'correct' boolean directly in them usually?
            // Let's re-verify the structure.
            // hadith.api.ts: options: { text: string; correct: boolean }[];

            // In Hadith, we just check locally if the selected index/text is correct or let backend decide
            // But Quran store calls sessionApi.submitAnswer.
            // Let's check if we have a robust submitAnswer in hadithApi.
            // hadith.api.ts: submitQuizAnswer: async (hadithId: number, isCorrect: boolean)

            const isCorrect = answer.correct; // Assuming answer object is passed back or index

            set({
                isSubmittingAnswer: false,
                lastAnswerResult: { correct: isCorrect },
                score: isCorrect ? score + 1 : score
            });
        } catch (error) {
            set({ isSubmittingAnswer: false, error: 'فشل في معالجة الإجابة' });
        }
    },

    nextQuestion: () => {
        const { questions, currentQuestionIndex, score, currentHadith } = get();
        if (currentQuestionIndex < questions.length - 1) {
            set({
                currentQuestionIndex: currentQuestionIndex + 1,
                lastAnswerResult: null
            });
        } else {
            // Quiz finished
            const percentage = (score / questions.length) * 100;
            const success = percentage >= 80;

            if (success && currentHadith) {
                hadithApi.confirmSession(currentHadith.id).catch(console.error);
            }

            set({
                status: 'result',
                quizSuccess: success
            });
        }
    },

    retryQuiz: () => {
        set({
            status: 'viewing',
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
            currentHadith: null,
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
