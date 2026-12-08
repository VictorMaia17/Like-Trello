import api from './api';
import { getUserId } from "./storage/localStorage";

// 1. Função para a tela de CADASTRO (Register.jsx)
export const registerUser = async (userData) => {
    try {
        const response = await api.post('/users', userData);
        return response.data;
    } catch (error) {
        if (error.response?.status === 409) {
            throw new Error("Este e-mail ou nome de usuário já está cadastrado.", { cause: error });
        }
        throw error;
    }
};

// 2. Função para a tela de LOGIN (Login.jsx)
export const searchUserByEmail = async (email) => {
    const response = await api.get("/users/search", { params: { email } });
    return response.data;
};

export const loginUser = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    return data;
};

export const logoutUser = async () => {
    await api.post("/auth/logout");
};

export const getCurrentUser = async () => {
    const userId = getUserId();
    if (!userId) throw new Error("Nenhum usuário está conectado.");

    const { data } = await api.get(`/users/${userId}`);
    return data;
};

export const updateCurrentUser = async (userData) => {
    const userId = getUserId();
    if (!userId) throw new Error("Nenhum usuário está conectado.");

    const { data } = await api.patch(`/users/${userId}`, userData);
    return data;
};