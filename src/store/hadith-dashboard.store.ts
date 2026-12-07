import { create } from 'zustand';

import { axiosInstance } from '@/lib/axios';
import { getErrorMessage } from '@/lib/errorHelper';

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
            const response = await axiosInstance.get<HadithDashboardStats>('/hadith/stats');
            set({ stats: response.data, isLoading: false });
        } catch (error) {
            set({
                error: getErrorMessage(error, 'فشل في تحميل إحصائيات الأحاديث'),
                isLoading: false,
            });
        }
    },
}));
