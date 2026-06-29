import axios from "axios";

// Create Axios instance with base URL pointing to the Laravel API
const api = axios.create({
    baseURL: "http://localhost:8000/api", // Adjust if your backend port differs
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
    withCredentials: true, // Important for Sanctum cookie-based auth if needed, though we use tokens mostly
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 (Unauthorized)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Clear storage and optionally redirect to login
            // We avoid window.location here to keep it pure, handled by store usually
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }
        return Promise.reject(error);
    }
);

export default api;
