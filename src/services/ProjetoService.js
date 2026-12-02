import api from "./controller/api";

// GET /api/v1/projects → [{ id, name, ownerId, createdAt }]
export const listProjects = async (page = 0, size = 20) => {
  const { data } = await api.get("/projects", { params: { page, size } });
  return data;
};

export const getProject = async (id) => {
    const { data } = await api.get(`/projects/${id}`);
    return data;
}

// POST /api/v1/projects { name } → { id }
export const createProject = async (name) => {
  const { data } = await api.post("/projects", { name });
  return data;
};

