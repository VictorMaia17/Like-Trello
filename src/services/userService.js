import api from './api';

// 1. Função para a tela de CADASTRO (Register.jsx)
export const registerUser = async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
};

// 2. Função para a tela de LOGIN (Login.jsx)
export const searchUserByEmail = async (email) => {
    const response = await api.get("/users/search", { params: { email } });
    return response.data;
};