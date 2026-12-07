import axios, { type InternalAxiosRequestConfig } from 'axios';

declare module 'axios' {
    interface AxiosRequestConfig {
        /** Set on the session probe: a 401 there means "signed out", not "expired". */
        silentAuth?: boolean;
    }
}

const FALLBACK_API_URL = 'http://localhost:8000/api';

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!configuredApiUrl && process.env.NODE_ENV === 'production') {
    // Fail closed: a production bundle must never guess which API host to talk to.
    throw new Error('NEXT_PUBLIC_API_URL must be set for a production build.');
}

const API_URL = configuredApiUrl || FALLBACK_API_URL;

/** Origin of the API host: where the session and CSRF cookies live. */
export const API_ORIGIN = (() => {
    try {
        return new URL(API_URL).origin;
    } catch {
        return '';
    }
})();

const CSRF_COOKIE = 'XSRF-TOKEN';
const CSRF_HEADER = 'X-XSRF-TOKEN';
const UNSAFE_METHODS = ['post', 'put', 'patch', 'delete'];

export const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 300000,
    // Auth is a session cookie now: it only travels when credentials are allowed.
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: CSRF_COOKIE,
    xsrfHeaderName: CSRF_HEADER,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

let csrfRequest: Promise<void> | null = null;

function hasCsrfCookie(): boolean {
    if (typeof document === 'undefined') return false;
    return document.cookie
        .split(';')
        .some((part) => part.trim().startsWith(`${CSRF_COOKIE}=`));
}

/**
 * Ask Sanctum for its CSRF cookie. Every unsafe request needs the matching
 * X-XSRF-TOKEN header, and the cookie has to exist before the header can be built.
 */
export function ensureCsrfCookie(force = false): Promise<void> {
    if (typeof window === 'undefined' || !API_ORIGIN) return Promise.resolve();
    if (!force && hasCsrfCookie()) return Promise.resolve();

    if (!csrfRequest) {
        csrfRequest = axios
            .get(`${API_ORIGIN}/sanctum/csrf-cookie`, { withCredentials: true })
            .then(() => undefined)
            .finally(() => {
                csrfRequest = null;
            });
    }

    return csrfRequest;
}

/** Endpoints where a 401 means "wrong credentials" or "already signing out", not an expired session. */
const SILENT_401_PATHS = ['/login', '/logout', '/register', '/password/send-code', '/password/verify-code', '/password/reset'];

function isSilentAuthRequest(url: string | undefined): boolean {
    if (!url) return false;
    return SILENT_401_PATHS.some((path) => url.endsWith(path));
}

interface RetriableConfig extends InternalAxiosRequestConfig {
    _csrfRetried?: boolean;
}

axiosInstance.interceptors.request.use(
    async (config) => {
        const method = (config.method ?? 'get').toLowerCase();
        if (UNSAFE_METHODS.includes(method)) {
            await ensureCsrfCookie();
        }
        return config;
    },
    (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const status = error.response?.status;
        const config = error.config as RetriableConfig | undefined;

        // 419: the CSRF token went stale. Refresh the cookie and replay the call once.
        if (status === 419 && config && !config._csrfRetried) {
            config._csrfRetried = true;
            await ensureCsrfCookie(true);
            return axiosInstance.request(config);
        }

        const isAuthFailure = status === 401 || status === 403;
        const silent = config?.silentAuth === true;

        if (isAuthFailure && !silent && typeof window !== 'undefined') {
            const onLoginPage = window.location.pathname === '/login';
            if (!isSilentAuthRequest(config?.url) && !onLoginPage) {
                window.alert('انتهت صلاحية الجلسة أو تم حذف الحساب. يرجى تسجيل الدخول مرة أخرى.');
                // Full reload so every store drops the stale session.
                window.location.assign(new URL('/login', window.location.origin).toString());
            }
        }

        return Promise.reject(error);
    }
);
