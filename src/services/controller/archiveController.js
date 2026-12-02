import api from './api';

export async function archiveProject(id) {
    const response = await api.patch(`/projects/${id}/archive`);
    return response.data;
}

export async function restoreProject(id) {
    const response = await api.patch(`/projects/${id}/restore`);
    return response.data;
}

export async function listArchivedProjects(userId, page = 0, size = 20) {
    const response = await api.get('/projects/archived', {
        params: { userId, page, size },
    });
    return response.data;
}