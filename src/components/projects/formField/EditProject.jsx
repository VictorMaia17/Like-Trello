import { useNavigate, useParams, Navigate } from "react-router";
import ProjectForm from "../formField/ProjectForm";
import useEditProject from "../../../hooks/project/useEditProject";

export default function EditProject({ onSave }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { project, loading } = useEditProject(id);

    if (loading) {
        return <p>Carregando projeto...</p>;
    }

    if (!project || project.archivedAt) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <ProjectForm
            title="Editar Projeto"
            submitLabel="Salvar Alterações"
            initialValues={project}
            onSubmit={(data) => {
                onSave({ ...project, ...data });
                navigate("/dashboard");
            }}
        />
    );
}