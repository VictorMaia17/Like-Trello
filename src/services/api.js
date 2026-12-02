import axios from 'axios';
import { getUserId } from './storage/localStorage';

const api = axios.create({
    baseURL: 'http://localhost:8080/api/v1',
});

api.interceptors.request.use((config) => {
    const userId = getUserId();

    if (userId) config.headers["X-User-Id"] = userId;

    return config;
});

export default api;