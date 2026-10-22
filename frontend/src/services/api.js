import axios from "axios";

export const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const TOKEN_STORAGE_KEY = "notiva-token";
export const AUTH_EXPIRED_EVENT = "notiva:auth-expired";

export const getStoredToken = () => {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
        return null;
    }
};

export const setStoredToken = (token) => {
    try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } catch {
        /* storage unavailable (private mode) — the session simply won't persist */
    }
};

export const clearStoredToken = () => {
    try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
        /* ignore */
    }
};

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { "Content-Type": "application/json" },
});

/**
 * Attaches the stored JWT to every outgoing request so protected routes work.
 */
api.interceptors.request.use((config) => {
    const token = getStoredToken();

    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

/**
 * A 401 on a request that carried a token means the session is no longer
 * valid. The token is dropped and an event is broadcast so the app can send
 * the user back to the login screen.
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const hadToken = Boolean(getStoredToken());

        if (status === 401 && hadToken) {
            clearStoredToken();
            window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
        }

        return Promise.reject(error);
    }
);

export default api;
