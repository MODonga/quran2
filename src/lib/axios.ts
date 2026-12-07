import axios from 'axios';

const FALLBACK_API_URL = 'http://localhost:8000/api';

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!configuredApiUrl && process.env.NODE_ENV === 'production') {
    // Fail closed: a production bundle must never guess which API host to talk to.
    throw new Error('NEXT_PUBLIC_API_URL must be set for a production build.');
}

const API_URL = configuredApiUrl || FALLBACK_API_URL;

export const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 300000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

/** Endpoints where a 401 means "wrong credentials" or "already signing out", not an expired session. */
const SILENT_401_PATHS = ['/login', '/logout', '/register', '/password/send-code', '/password/verify-code', '/password/reset'];

function isSilentAuthRequest(url: string | undefined): boolean {
    if (!url) return false;
    return SILENT_401_PATHS.some((path) => url.endsWith(path));
}

axiosInstance.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = window.localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const isAuthFailure = status === 401 || status === 403;

        if (isAuthFailure && typeof window !== 'undefined') {
            const onLoginPage = window.location.pathname === '/login';
            if (!isSilentAuthRequest(error.config?.url) && !onLoginPage) {
                window.alert('انتهت صلاحية الجلسة أو تم حذف الحساب. يرجى تسجيل الدخول مرة أخرى.');
                window.localStorage.removeItem('token');
                window.localStorage.removeItem('user');
                // Full reload so every store drops the stale session.
                window.location.assign(new URL('/login', window.location.origin).toString());
            }
        }

        return Promise.reject(error);
    }
);
