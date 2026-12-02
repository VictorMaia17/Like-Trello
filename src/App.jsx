import { useState } from "react"
import { Routes, Route, Navigate } from "react-router"
import Login from "./pages/auth/Login"
import Register from "./pages/auth/Register"
import Dashboard from "./pages/dashboard/Dashboard"
import PaginaProjeto from "./pages/projeto/PaginaProjeto"
import CreateProject from "./components/projects/formField/CreateProject"
import EditProject from "./components/projects/formField/EditProject"
import { archiveProject, restoreProject } from "./services/controller/archiveController"
import { updateProject } from "./services/controller/editController"
import "./app.css"

function App() {
  const [projects, setProjects] = useState([
    {
      id: 1,
      name: "Projeto Alpha",
      description: "Desenvolvimento da nova interface.",
      progress: 75,
    },
    {
      id: 2,
      name: "Projeto Beta",
      description: "Migração de banco de dados legado.",
      progress: 30,
    },
    {
      id: 3,
      name: "Marketing Q4",
      description: "Campanha de lançamento de final de ano.",
      progress: 90,
    },
  ])

  function saveProject(project) {
    setProjects((current) => {
      const exists = current.some((p) => p.id === project.id)
      return exists
        ? current.map((p) => (p.id === project.id ? project : p))
        : [...current, project]
    })
  }

  async function saveEditedProject(project) {
    try {
      const updated = await updateProject(project.id, {
        name: project.name,
        description: project.description,
      })
      setProjects((current) =>
        current.map((p) => (p.id === project.id ? { ...p, ...updated } : p))
      )
    } catch (error) {
      console.error("Erro ao editar projeto:", error)
      throw error
    }
  }

  async function toggleArchive(id) {
    const project = projects.find((p) => p.id === id)
    if (!project) return

    try {
      const updated = project.archived
        ? await restoreProject(id)
        : await archiveProject(id)
      setProjects((current) =>
        current.map((p) => (p.id === id ? { ...p, ...updated } : p))
      )
    } catch (error) {
      console.error("Erro ao arquivar projeto:", error)
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />

      <Route
        path="/dashboard"
        element={<Dashboard projects={projects} onToggleArchive={toggleArchive} />}
      />

      <Route
        path="/projects/crud"
        element={<CreateProject onSave={saveProject} />}
      />

      <Route
        path="/projects/:id/edit"
        element={<EditProject onSave={saveEditedProject} />}
      />

      <Route
        path="/projeto/:nome"
        element={<PaginaProjeto projects={projects} />}
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
export default App