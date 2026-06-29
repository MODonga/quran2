import { axiosInstance } from './axios';

export interface HadithBook {
    id: number;
    name: string;
    author: string | null;
    description: string | null;
    created_at: string;
    updated_at: string;
}

export interface HadithChapter {
    id: number;
    book_id: number;
    name: string;
}

export interface Hadith {
    id: number;
    book_id: number;
    chapter_id: number;
    number_in_book: number;
    text: string;
    text_en: string | null;
    narrator_en: string | null;
    grade: string | null;
    book?: HadithBook;
    chapter?: HadithChapter;
}

export interface HadithReviewSchedule {
    id: number;
    user_id: number;
    hadith_id: number;
    scheduled_at: string;
    interval: number;
    status: 'pending' | 'done' | 'missed';
    hadith?: Hadith;
}

export interface HadithQuestion {
    type: 'mcq' | 'book_source' | 'completion';
    prompt: string;
    options: { text: string; correct: boolean }[];
    hadith_id: number;
}

export const hadithApi = {
    getBooks: async (): Promise<HadithBook[]> => {
        const response = await axiosInstance.get('/hadith/books');
        return response.data;
    },

    getChapters: async (bookId: number): Promise<HadithChapter[]> => {
        const response = await axiosInstance.get(`/hadith/books/${bookId}/chapters`);
        return response.data;
    },

    getHadiths: async (bookId: number, chapterId?: number, page: number = 1): Promise<{ data: Hadith[], last_page: number }> => {
        let url = `/hadith/books/${bookId}/hadiths?page=${page}`;
        if (chapterId) {
            url += `&chapter_id=${chapterId}`;
        }
        const response = await axiosInstance.get(url);
        return response.data;
    },

    getHadith: async (id: number): Promise<Hadith> => {
        const response = await axiosInstance.get(`/hadith/${id}`);
        return response.data;
    },

    getDueReviews: async (): Promise<HadithReviewSchedule[]> => {
        const response = await axiosInstance.get('/hadith-review/due');
        return response.data;
    },

    confirmMemorization: async (hadithId: number, success: boolean): Promise<void> => {
        await axiosInstance.post('/hadith-review/confirm', { hadith_id: hadithId, success });
    },

    generateQuiz: async (hadithId: number): Promise<HadithQuestion[]> => {
        const response = await axiosInstance.get(`/hadith-quiz/generate?hadith_id=${hadithId}`);
        return response.data;
    },

    submitQuizAnswer: async (hadithId: number, isCorrect: boolean): Promise<void> => {
        await axiosInstance.post('/hadith-quiz/submit', { hadith_id: hadithId, is_correct: isCorrect });
    },

    startSession: async (): Promise<{ status: string; mode?: string; next_hadith?: Hadith; message?: string }> => {
        const response = await axiosInstance.post('/hadith/session/start');
        return response.data;
    },

    confirmSession: async (hadithId: number): Promise<void> => {
        await axiosInstance.post('/hadith/session/confirm', { hadith_id: hadithId });
    }
};
