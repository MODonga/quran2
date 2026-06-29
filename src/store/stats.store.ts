import { create } from 'zustand';
import { dashboardApi, DetailedStats, FailedAyah } from '@/lib/dashboard.api';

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
                memorizedAyahs: stats.memorized_ayahs,
                streak: stats.streak,
                totalDays: stats.total_days,
                accuracy: stats.accuracy,
                mostFailedAyahs: stats.most_failed_ayahs || [],
                isLoading: false
            });
        } catch (error: any) {
            set({
                error: error.response?.data?.message || 'فشل في تحميل الإحصائيات',
                isLoading: false
            });
        }
    }
}));
