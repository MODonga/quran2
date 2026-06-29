import { axiosInstance } from './axios';

export interface DashboardStats {
    memorized_ayahs: number;
    streak: number;
    total_days: number;
    accuracy: number;
    has_pending_reviews: boolean;
}

export interface FailedAyah {
    surah: string;
    ayah_number: number;
    fails: number;
}

export interface DetailedStats extends DashboardStats {
    most_failed_ayahs: FailedAyah[];
}

export const dashboardApi = {
    getStats: async (): Promise<DashboardStats> => {
        const response = await axiosInstance.get('/stats');
        return response.data;
    },

    getDetailedStats: async (): Promise<DetailedStats> => {
        const response = await axiosInstance.get('/stats'); // The endpoint returns detailed info per prompt
        return response.data;
    },

    startSession: async (): Promise<{ status: string; next_ayah?: any }> => {
        const response = await axiosInstance.post('/session/start');
        return response.data;
    }
};
