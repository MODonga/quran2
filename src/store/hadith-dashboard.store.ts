import { create } from 'zustand';
import { axiosInstance } from '@/lib/axios';

export interface HadithDashboardStats {
    memorized_hadiths: number;
    streak: number;
    accuracy: number;
    has_pending_reviews: boolean;
}

interface HadithDashboardState {
    stats: HadithDashboardStats | null;
    isLoading: boolean;
    error: string | null;
    fetchStats: () => Promise<void>;
}

export const useHadithDashboardStore = create<HadithDashboardState>((set) => ({
    stats: null,
    isLoading: false,
    error: null,

    fetchStats: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await axiosInstance.get('/hadith/stats');
            set({ stats: response.data, isLoading: false });
        } catch (error: any) {
            set({
                error: error.response?.data?.message || 'Failed to load Hadith stats',
                isLoading: false
            });
        }
    },
}));
