import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { audioApi, Reciter } from '@/lib/audio.api';

interface AudioState {
    reciters: Reciter[];
    currentReciter: Reciter | null;
    audioUrl: string | null;
    isPlaying: boolean;
    isLoading: boolean;
    error: string | null;

    fetchReciters: () => Promise<void>;
    setReciter: (reciter: Reciter) => void;
    loadAudio: (surahId: number, ayahNumber: number) => Promise<void>;
    togglePlay: (play?: boolean) => void;
    reset: () => void;
}

export const useAudioStore = create<AudioState>()(
    persist(
        (set, get) => ({
            reciters: [],
            currentReciter: null,
            audioUrl: null,
            isPlaying: false,
            isLoading: false,
            error: null,

            fetchReciters: async () => {
                // Always fetch to ensure we have the latest list from DB
                // if (get().reciters.length > 0) return; 
                set({ isLoading: true });
                try {
                    const reciters = await audioApi.getReciters();
                    set({
                        reciters,
                        currentReciter: get().currentReciter || reciters[0] || null,
                        isLoading: false
                    });
                } catch (error) {
                    set({ error: 'فشل في تحميل قائمة القراء', isLoading: false });
                }
            },

            setReciter: (reciter) => {
                set({ currentReciter: reciter, audioUrl: null, isPlaying: false });
            },

            loadAudio: async (surahId, ayahNumber) => {
                set({ isLoading: true, error: null, isPlaying: false });
                try {
                    const reciterId = get().currentReciter?.id;
                    const { url } = await audioApi.getRecitation(surahId, ayahNumber, reciterId);
                    set({ audioUrl: url, isLoading: false });
                } catch (error) {
                    set({ error: 'فشل في تحميل التسجيل الصوتي', isLoading: false });
                }
            },

            togglePlay: (play) => {
                set((state) => ({ isPlaying: play !== undefined ? play : !state.isPlaying }));
            },

            reset: () => {
                set({ audioUrl: null, isPlaying: false, error: null });
            }
        }),
        {
            name: 'audio-storage',
            partialize: (state) => ({ currentReciter: state.currentReciter }),
        }
    )
);
