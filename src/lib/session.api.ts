import { axiosInstance } from './axios';

export interface Ayah {
    ayah_id: number;
    surah_id: number;
    text: string;
    surah_name: string;
    ayah_number: number;
}

export interface StartSessionResponse {
    status: 'review_pending' | 'new_ayah_unlocked' | 'viewing' | 'completed' | 'error';
    next_ayah?: Ayah;
    message?: string;
    mode?: 'new' | 'review';
}

export type QuestionType = 'mcq' | 'complete' | 'ordering' | 'next_ayah' | 'prev_ayah';

export interface QuizOption {
    ayah_id: number;
    text: string;
}

export type QuizAnswer = string | number | number[];

export interface QuizQuestion {
    id: number;
    type: QuestionType;
    question: string;
    /** Legacy payloads send plain strings; current ones send objects with an `ayah_id`. */
    options?: Array<string | QuizOption>;
    correct_option?: number;
}

export interface QuizSubmissionResponse {
    status?: string;
    correct: boolean;
    feedback?: string;
    /** Text of the right answer; the backend sends it instead of `correct_option`. */
    correct_answer?: string;
}

/** What a question shows after grading. */
export interface AnswerResult {
    correct: boolean;
    feedback?: string;
    correctAnswer?: string;
}

export const sessionApi = {
    startSession: async (): Promise<StartSessionResponse> => {
        const response = await axiosInstance.post<StartSessionResponse>('/session/start');
        return response.data;
    },

    generateQuiz: async (
        limit = 5,
        targetAyahId?: number,
        mode?: 'new' | 'review'
    ): Promise<QuizQuestion[]> => {
        const params = new URLSearchParams({ limit: String(limit) });
        if (targetAyahId) params.set('target_ayah_id', String(targetAyahId));
        if (mode) params.set('mode', mode);

        const response = await axiosInstance.get<QuizQuestion[]>(`/quiz/generate?${params.toString()}`);
        return response.data;
    },

    submitAnswer: async (questionId: number, answer: QuizAnswer): Promise<QuizSubmissionResponse> => {
        const response = await axiosInstance.post<QuizSubmissionResponse>('/quiz/submit', {
            question_id: questionId,
            answer,
        });
        return response.data;
    },

    submitReview: async (ayahId: number, isCorrect: boolean): Promise<void> => {
        // The backend accepts both `success` and `is_correct`; `success` is canonical.
        await axiosInstance.post('/review/submit', { ayah_id: ayahId, success: isCorrect });
    },

    confirmAyah: async (ayahId: number): Promise<void> => {
        await axiosInstance.post('/ayah/confirm', { ayah_id: ayahId });
    },
};
