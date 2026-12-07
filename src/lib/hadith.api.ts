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

export interface HadithOption {
    text: string;
    correct: boolean;
}

export interface HadithQuestion {
    type: 'mcq' | 'book_source' | 'completion';
    prompt: string;
    options: HadithOption[];
    hadith_id: number;
}

/** The hadith quiz is graded in the browser from the option's `correct` flag. */
export interface HadithAnswer {
    correct: boolean;
}

export interface HadithSessionStart {
    status: string;
    mode?: 'new' | 'review';
    next_hadith?: Hadith;
    message?: string;
}

export interface PaginatedHadiths {
    data: Hadith[];
    last_page: number;
}

export const hadithApi = {
    getBooks: async (): Promise<HadithBook[]> => {
        const response = await axiosInstance.get<HadithBook[]>('/hadith/books');
        return response.data;
    },

    getChapters: async (bookId: number): Promise<HadithChapter[]> => {
        const response = await axiosInstance.get<HadithChapter[]>(`/hadith/books/${bookId}/chapters`);
        return response.data;
    },

    getHadiths: async (bookId: number, chapterId?: number, page = 1): Promise<PaginatedHadiths> => {
        const params = new URLSearchParams({ page: String(page) });
        if (chapterId) params.set('chapter_id', String(chapterId));

        const response = await axiosInstance.get<PaginatedHadiths>(
            `/hadith/books/${bookId}/hadiths?${params.toString()}`
        );
        return response.data;
    },

    getHadith: async (id: number): Promise<Hadith> => {
        const response = await axiosInstance.get<Hadith>(`/hadith/${id}`);
        return response.data;
    },

    getDueReviews: async (): Promise<HadithReviewSchedule[]> => {
        const response = await axiosInstance.get<HadithReviewSchedule[]>('/hadith-review/due');
        return response.data;
    },

    confirmMemorization: async (hadithId: number, success: boolean): Promise<void> => {
        await axiosInstance.post('/hadith-review/confirm', { hadith_id: hadithId, success });
    },

    generateQuiz: async (hadithId: number): Promise<HadithQuestion[]> => {
        const response = await axiosInstance.get<HadithQuestion[]>(`/hadith-quiz/generate?hadith_id=${hadithId}`);
        return response.data;
    },

    submitQuizAnswer: async (hadithId: number, isCorrect: boolean): Promise<void> => {
        await axiosInstance.post('/hadith-quiz/submit', { hadith_id: hadithId, is_correct: isCorrect });
    },

    startSession: async (): Promise<HadithSessionStart> => {
        const response = await axiosInstance.post<HadithSessionStart>('/hadith/session/start');
        return response.data;
    },

    confirmSession: async (hadithId: number): Promise<void> => {
        await axiosInstance.post('/hadith/session/confirm', { hadith_id: hadithId });
    },
};
