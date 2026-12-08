import { Navigate, Outlet } from "react-router";
import { hasAuthSession } from "../../services/storage/localStorage";

export default function PublicRoute() {
    const authenticated = hasAuthSession();

    // Se o usuário JÁ está logado, não deixa ele ver a tela de Login/Cadastro.
    // Manda ele direto pro Dashboard.
    if (authenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    // Se não está logado, deixa ele ver a tela de Login/Cadastro.
    return <Outlet />;
}