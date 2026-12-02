import { useLocation, Navigate, Outlet } from "react-router";
import { getUserId } from "../../services/storage/localStorage";

export default function ProtectedRoute() {
    const location = useLocation();
    const userId = getUserId();

    if (!userId) {
        return (
            <Navigate to="/login" replace state={{ from: location }} />
        );
    }

    return <Outlet />;
}