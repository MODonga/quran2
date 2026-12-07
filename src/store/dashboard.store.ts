import { create } from 'zustand';

import { authApi } from '@/lib/auth.api';
import { dashboardApi, type DashboardStats } from '@/lib/dashboard.api';
import { getErrorMessage } from '@/lib/errorHelper';

export interface LastAyahSummary {
    id: number;
    text: string;
    surah: string;
}

interface DashboardState {
    stats: DashboardStats | null;
    lastAyah: LastAyahSummary | null;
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
            const [statsData, profileData] = await Promise.all([
                dashboardApi.getStats(),
                authApi.getProfile(),
            ]);

            const hasLastAyah =
                typeof profileData.last_ayah_id === 'number' &&
                typeof profileData.last_ayah_text === 'string' &&
                typeof profileData.last_surah_name === 'string';

            set({
                stats: statsData,
                lastAyah: hasLastAyah
                    ? {
                        id: profileData.last_ayah_id as number,
                        text: profileData.last_ayah_text as string,
                        surah: profileData.last_surah_name as string,
                    }
                    : null,
                isLoading: false,
            });
        } catch (error) {
            set({
                error: getErrorMessage(error, 'فشل في تحميل بيانات لوحة التحكم'),
                isLoading: false,
            });
        }
    },
}));
