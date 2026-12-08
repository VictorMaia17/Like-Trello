import { Routes, Route, Navigate } from "react-router"
import Login from "./formPages/Login.jsx"
import Register from "./formPages/Register.jsx"
import Dashboard from "./components/dashboard/Dashboard"
import PaginaProjeto from "./components/projects/view/PaginaProjeto"
import CreateProject from "./components/projects/formField/CreateProject"
import EditProject from "./components/projects/formField/EditProject"
import ProtectedRoute from "./components/protectedRoute/ProtectedRoute"
import PublicRoute from "./components/publicRoute/PublicRoute"
import WorkspaceLayout from "./components/layout/WorkspaceLayout"
import ProfilePage from "./pages/ProfilePage"
import ArchivedProjectsPage from "./pages/ArchivedProjectsPage"
import "./app.css"

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects/crud" element={<CreateProject />} />
          <Route path="/projects/:id/edit" element={<EditProject />} />
          <Route path="/projeto/:id" element={<PaginaProjeto />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/projetos/arquivados" element={<ArchivedProjectsPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
export default App