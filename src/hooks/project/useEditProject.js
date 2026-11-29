import { useEffect, useState } from "react";
import { getProject } from "../../services/ProjetoService";

export default function useEditProject(id) {
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProject() {
            try {
                const data = await getProject(id);
                setProject(data);
            } catch (error) {
                console.error("Erro ao buscar projeto:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchProject();
    }, [id]);

    return { project, loading };
}
