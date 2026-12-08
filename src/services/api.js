import axios from 'axios';
import { clearAuthSession, getAuthToken, getUserId } from './storage/localStorage';

const api = axios.create({
    baseURL: 'http://localhost:8081/api/v1',
});

api.interceptors.request.use((config) => {
    const token = getAuthToken();
    const userId = getUserId();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        if (userId) config.headers["X-User-Id"] = userId;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !error.config?.url?.includes("/auth/login")) {
            clearAuthSession();
            if (typeof window !== "undefined") {
                window.dispatchEvent(new Event("darutask:session-expired"));
            }
        }
        return Promise.reject(error);
    }
);

export default api;