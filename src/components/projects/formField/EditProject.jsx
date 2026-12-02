import { useState } from "react";
import { useNavigate, useParams, Navigate } from "react-router";
import ProjectForm from "../formField/ProjectForm";
import useEditProject from "../../../hooks/project/useEditProject";
import { updateProject } from "../../../services/ProjetoService";

export default function EditProject() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { project, loading } = useEditProject(id);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async ({ name }) => {
        setSaving(true);
        setError("");
        try {
            await updateProject(id, name);
            navigate("/dashboard");
        } catch (requestError) {
            console.error("Erro ao atualizar projeto:", requestError);
            const responseData = requestError.response?.data;
            const message = typeof responseData === "string" ? responseData : responseData?.message;
            setError(typeof message === "string" ? message : "Não foi possível salvar o nome do projeto.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Carregando projeto...</p>;
    }

    if (!project || project.archivedAt) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <ProjectForm
            title="Editar Projeto"
            submitLabel={saving ? "Salvando..." : "Salvar Alterações"}
            initialValues={project}
            onSubmit={handleSubmit}
            showDescription={false}
            errorMessage={error}
            isSubmitting={saving}
        />
    );
}