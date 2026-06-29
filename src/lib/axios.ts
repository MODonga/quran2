import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://quran-production-9f01.up.railway.app/api';

if (!process.env.NEXT_PUBLIC_API_URL && typeof window !== 'undefined') {
    console.warn('NEXT_PUBLIC_API_URL is not defined. Using fallback URL:', API_URL);
}

export const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 300000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            // Don't redirect if we are hitting the login endpoint (invalid credentials)
            // or if we are already on the login page
            const isLoginRequest = error.config?.url?.endsWith('/login');
            const isLoginPage = typeof window !== 'undefined' && window.location.pathname === '/login';

            if (!isLoginRequest && !isLoginPage) {
                if (typeof window !== 'undefined') {
                    // Notify user before redirecting so they know why it happened
                    alert('انتهت صلاحية الجلسة أو تم حذف الحساب. يرجى تسجيل الدخول مرة أخرى.');

                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);
