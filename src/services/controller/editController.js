import api from './api';

export async function updateProject(id, { name, description }) {
    const response = await api.put(`/projects/${id}`, { name, description });
    return response.data;
}