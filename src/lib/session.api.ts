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

export interface QuizQuestion {
    id: number;
    type: QuestionType;
    question: string;
    options?: (string | QuizOption)[]; // Supports both legacy string[] and new QuizOption[]
    correct_option?: number; // For MCQ
    // For 'complete', validation might be backend-only or we get a hash/text for client-side check if needed. 
    // Should ideally send answer to backend for validation.
}

export interface QuizSubmissionResponse {
    correct: boolean;
    feedback?: string;
    correct_answer?: string; // To show if wrong
}

export const sessionApi = {
    startSession: async (): Promise<StartSessionResponse> => {
        const response = await axiosInstance.post('/session/start');
        return response.data;
    },

    generateQuiz: async (limit: number = 5, targetAyahId?: number, mode?: 'new' | 'review'): Promise<QuizQuestion[]> => {
        let url = `/quiz/generate?limit=${limit}`;
        if (targetAyahId) {
            url += `&target_ayah_id=${targetAyahId}`;
        }
        if (mode) {
            url += `&mode=${mode}`;
        }
        const response = await axiosInstance.get(url);
        return response.data;
    },

    submitAnswer: async (questionId: number, answer: string | number | number[]): Promise<QuizSubmissionResponse> => {
        const response = await axiosInstance.post('/quiz/submit', { question_id: questionId, answer });
        return response.data;
    },

    submitReview: async (ayahId: number, isCorrect: boolean): Promise<void> => {
        // Backend accepts both 'success' and 'is_correct'; use 'success' as canonical name
        await axiosInstance.post('/review/submit', { ayah_id: ayahId, success: isCorrect });
    },

    confirmAyah: async (ayahId: number): Promise<void> => {
        await axiosInstance.post('/ayah/confirm', { ayah_id: ayahId });
    },
};
