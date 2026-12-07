import { axiosInstance } from './axios';

import type { Ayah } from './session.api';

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

export interface StartSessionResult {
    status: string;
    next_ayah?: Ayah;
}

export const dashboardApi = {
    getStats: async (): Promise<DashboardStats> => {
        const response = await axiosInstance.get<DashboardStats>('/stats');
        return response.data;
    },

    getDetailedStats: async (): Promise<DetailedStats> => {
        // `GET /stats` returns the detailed payload for this API version.
        const response = await axiosInstance.get<DetailedStats>('/stats');
        return response.data;
    },

    startSession: async (): Promise<StartSessionResult> => {
        const response = await axiosInstance.post<StartSessionResult>('/session/start');
        return response.data;
    },
};
