import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "notiva_token";

export const getToken = () => {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
};

export const saveToken = (token) => {
    try {
        localStorage.setItem(TOKEN_KEY, token);
    } catch {
        /* ignore storage errors */
    }
};

export const removeToken = () => {
    try {
        localStorage.removeItem(TOKEN_KEY);
    } catch {
        /* ignore storage errors */
    }
};

const api = axios.create({
    baseURL: API_URL,
    headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth API
export const getAuthConfig = () => api.get("/auth/config").then((r) => r.data);
export const getMe = () => api.get("/auth/me").then((r) => r.data);
export const registerWithPassword = (data) => api.post("/auth/register", data).then((r) => r.data);
export const loginWithPassword = (data) => api.post("/auth/login", data).then((r) => r.data);
export const loginWithGoogle = (data) => api.post("/auth/google", data).then((r) => r.data);
export const loginWithFirebase = (idToken) =>
    api.post("/auth/firebase", { idToken }).then((r) => r.data);
export const sendEmailCode = (email) =>
    api.post("/auth/email-code/send", { email }).then((r) => r.data);
export const verifyEmailCode = (data) =>
    api.post("/auth/email-code/verify", data).then((r) => r.data);

// Notes API (SQL-backed)
export const fetchNotes = (params = {}) => api.get("/notes", { params }).then((r) => r.data);
export const fetchNoteStats = () => api.get("/notes/stats").then((r) => r.data);
export const createNote = (data) => api.post("/notes", data).then((r) => r.data);
export const updateNote = (id, data) => api.put(`/notes/${id}`, data).then((r) => r.data);
export const deleteNote = (id) => api.delete(`/notes/${id}`).then((r) => r.data);

export default api;
