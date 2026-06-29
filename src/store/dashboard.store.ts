import { create } from 'zustand';
import { dashboardApi, DashboardStats } from '@/lib/dashboard.api';
import { authApi } from '@/lib/auth.api';

interface DashboardState {
    stats: DashboardStats | null;
    lastAyah: {
        id: number;
        text: string;
        surah: string;
    } | null;
    isLoading: boolean;
    error: string | null;

    fetchDashboardData: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
    stats: null,
    lastAyah: null,
    isLoading: false,
    error: null,

    fetchDashboardData: async () => {
        set({ isLoading: true, error: null });
        try {
            // Fetch stats and profile in parallel
            const [statsData, profileData] = await Promise.all([
                dashboardApi.getStats(),
                authApi.getProfile()
            ]);

            set({
                stats: statsData,
                lastAyah: {
                    id: profileData.last_ayah_id,
                    text: profileData.last_ayah_text,
                    surah: profileData.last_surah_name
                },
                isLoading: false
            });
        } catch (error: any) {
            console.error('Failed to fetch dashboard data:', error);
            set({
                error: error.response?.data?.message || 'Failed to load dashboard data',
                isLoading: false
            });
        }
    },
}));
