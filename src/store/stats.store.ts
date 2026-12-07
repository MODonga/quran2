import { create } from 'zustand';

import { dashboardApi, type FailedAyah } from '@/lib/dashboard.api';
import { getErrorMessage } from '@/lib/errorHelper';

interface StatsState {
    memorizedAyahs: number;
    streak: number;
    totalDays: number;
    accuracy: number;
    mostFailedAyahs: FailedAyah[];
    isLoading: boolean;
    error: string | null;

    fetchStats: () => Promise<void>;
}

export const useStatsStore = create<StatsState>((set) => ({
    memorizedAyahs: 0,
    streak: 0,
    totalDays: 0,
    accuracy: 0,
    mostFailedAyahs: [],
    isLoading: false,
    error: null,

    fetchStats: async () => {
        set({ isLoading: true, error: null });
        try {
            const stats = await dashboardApi.getDetailedStats();
            set({
                memorizedAyahs: stats.memorized_ayahs ?? 0,
                streak: stats.streak ?? 0,
                totalDays: stats.total_days ?? 0,
                accuracy: stats.accuracy ?? 0,
                mostFailedAyahs: stats.most_failed_ayahs ?? [],
                isLoading: false,
            });
        } catch (error) {
            set({
                error: getErrorMessage(error, 'فشل في تحميل الإحصائيات'),
                isLoading: false,
            });
        }
    },
}));
