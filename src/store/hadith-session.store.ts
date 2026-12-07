import { create } from 'zustand';

import { hadithApi, type Hadith, type HadithAnswer, type HadithQuestion } from '@/lib/hadith.api';
import { getErrorMessage } from '@/lib/errorHelper';
import { isQuizPassed } from '@/lib/quiz';

type SessionStatus = 'idle' | 'loading' | 'viewing' | 'quizzing' | 'result' | 'completed';

interface HadithSessionState {
    currentHadith: Hadith | null;
    status: SessionStatus;
    mode: 'new' | 'review' | null;
    isLoading: boolean;
    error: string | null;
    message: string | null;

    // Quiz state
    questions: HadithQuestion[];
    currentQuestionIndex: number;
    isSubmittingAnswer: boolean;
    lastAnswerResult: { correct: boolean; feedback?: string } | null;
    score: number;
    quizSuccess: boolean;

    initSession: () => Promise<void>;
    startQuiz: () => Promise<void>;
    submitAnswer: (answer: HadithAnswer) => void;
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
                set({ status: 'completed', message: response.message ?? null, isLoading: false });
                return;
            }

            if (response.next_hadith) {
                set({
                    status: 'viewing',
                    currentHadith: response.next_hadith,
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
        const { currentHadith } = get();
        if (!currentHadith) return;

        set({ isLoading: true, error: null });
        try {
            const questions = await hadithApi.generateQuiz(currentHadith.id);
            if (questions.length === 0) {
                set({ error: 'لم يتم توليد أي سؤال لهذا الحديث.', isLoading: false, status: 'viewing' });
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
            set({ error: getErrorMessage(error, 'فشل في توليد الاختبار'), isLoading: false, status: 'viewing' });
        }
    },

    submitAnswer: (answer) => {
        const { questions, currentQuestionIndex, score } = get();
        if (!questions[currentQuestionIndex]) return;

        set({
            isSubmittingAnswer: false,
            lastAnswerResult: { correct: answer.correct },
            score: answer.correct ? score + 1 : score,
        });
    },

    nextQuestion: () => {
        const { questions, currentQuestionIndex, score, currentHadith } = get();

        if (currentQuestionIndex < questions.length - 1) {
            set({ currentQuestionIndex: currentQuestionIndex + 1, lastAnswerResult: null });
            return;
        }

        const success = isQuizPassed(score, questions.length);
        if (success && currentHadith) {
            // Fire-and-forget: the result screen should not wait on the write.
            void hadithApi.confirmSession(currentHadith.id).catch(() => undefined);
        }

        set({ status: 'result', quizSuccess: success });
    },

    retryQuiz: () => {
        set({
            status: 'viewing',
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
            currentHadith: null,
            status: 'idle',
            mode: null,
            error: null,
            message: null,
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
