import { axiosInstance } from './axios';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export const authApi = {
    login: async (credentials: LoginCredentials) => {
        const response = await axiosInstance.post('/login', credentials);
        return response.data;
    },

    register: async (data: RegisterData) => {
        const response = await axiosInstance.post('/register', data);
        return response.data;
    },

    getProfile: async () => {
        const response = await axiosInstance.get('/profile');
        return response.data; // Backend returns user object directly or wrapped? likely directly based on `response()->json($request->user())`
    },

    logout: async () => {
        const response = await axiosInstance.post('/logout');
        return response.data;
    },

    updateProfile: async (data: { name: string; email: string }) => {
        const response = await axiosInstance.put('/profile', data);
        return response.data;
    },

    changePassword: async (data: any) => {
        const response = await axiosInstance.post('/profile/change-password', data);
        return response.data;
    },

    sendResetCode: async (email: string) => {
        const response = await axiosInstance.post('/password/send-code', { email });
        return response.data;
    },

    verifyResetCode: async (email: string, code: string) => {
        const response = await axiosInstance.post('/password/verify-code', { email, code });
        return response.data;
    },

    resetPassword: async (data: any) => {
        const response = await axiosInstance.post('/password/reset', data);
        return response.data;
    },
};
