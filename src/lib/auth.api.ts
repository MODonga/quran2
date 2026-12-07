import { axiosInstance } from './axios';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    current_level?: number;
    streak?: number;
    last_ayah_id?: number | null;
    last_ayah_text?: string | null;
    last_surah_name?: string | null;
}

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

export interface LoginResponse {
    user: AuthUser;
}

export interface ProfileUpdateResponse {
    message?: string;
    user?: AuthUser;
}

export interface ChangePasswordData {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
}

export interface ResetPasswordData {
    email: string;
    code: string;
    password: string;
    password_confirmation: string;
}

export const authApi = {
    login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
        // The session cookie is set by this response; no token is returned to the browser.
        const response = await axiosInstance.post<LoginResponse>('/login', credentials);
        return response.data;
    },

    register: async (data: RegisterData): Promise<{ message?: string }> => {
        const response = await axiosInstance.post<{ message?: string }>('/register', data);
        return response.data;
    },

    /**
     * Backend returns the user object directly for `GET /profile`.
     * `silent` is for the boot-time session probe: a 401 there just means "signed out".
     */
    getProfile: async (options?: { silent?: boolean }): Promise<AuthUser> => {
        const response = await axiosInstance.get<AuthUser>('/profile', {
            silentAuth: options?.silent === true,
        });
        return response.data;
    },

    logout: async (): Promise<{ message?: string }> => {
        const response = await axiosInstance.post<{ message?: string }>('/logout');
        return response.data;
    },

    updateProfile: async (data: { name: string; email: string }): Promise<ProfileUpdateResponse> => {
        const response = await axiosInstance.put<ProfileUpdateResponse>('/profile', data);
        return response.data;
    },

    changePassword: async (data: ChangePasswordData): Promise<{ message?: string }> => {
        const response = await axiosInstance.post<{ message?: string }>('/profile/change-password', data);
        return response.data;
    },

    sendResetCode: async (email: string): Promise<{ message?: string }> => {
        const response = await axiosInstance.post<{ message?: string }>('/password/send-code', { email });
        return response.data;
    },

    verifyResetCode: async (email: string, code: string): Promise<{ message?: string }> => {
        const response = await axiosInstance.post<{ message?: string }>('/password/verify-code', { email, code });
        return response.data;
    },

    resetPassword: async (data: ResetPasswordData): Promise<{ message?: string }> => {
        const response = await axiosInstance.post<{ message?: string }>('/password/reset', data);
        return response.data;
    },
};
