import { axiosInstance } from './axios';

export interface Reciter {
    id: number;
    name: string;
    style: string | null;
}

export interface RecitationResponse {
    url: string;
}

export const audioApi = {
    getReciters: async (): Promise<Reciter[]> => {
        const response = await axiosInstance.get('/reciters'); // Assuming endpoint exists
        return response.data;
    },

    getRecitation: async (surahId: number, ayahNumber: number, reciterId?: number): Promise<RecitationResponse> => {
        let url = `/recitation?surah_id=${surahId}&ayah_number=${ayahNumber}`;
        if (reciterId) {
            url += `&reciter_id=${reciterId}`;
        }
        const response = await axiosInstance.get(url);
        return response.data;
    }
};
