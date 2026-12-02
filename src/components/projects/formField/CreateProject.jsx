import { useState } from "react";
import { useNavigate } from "react-router";
import ProjectForm from "../formField/ProjectForm";
import { createProject } from "../../../services/ProjetoService";

export default function CreateProject() {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async ({ name }) => {
        setSaving(true);
        setError("");
        try {
            await createProject(name);
            navigate("/dashboard");
        } catch (requestError) {
            console.error("Erro ao criar projeto:", requestError);
            const responseData = requestError.response?.data;
            const message = typeof responseData === "string" ? responseData : responseData?.message;
            setError(typeof message === "string" ? message : "Não foi possível criar o projeto.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <ProjectForm
            title="Novo Projeto"
            submitLabel="Salvar Projeto"
            onSubmit={handleSubmit}
            showDescription={false}
            errorMessage={error}
            isSubmitting={saving}
        />
    );
}