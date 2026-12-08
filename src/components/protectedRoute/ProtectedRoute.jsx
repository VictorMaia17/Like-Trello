import { useEffect, useState } from "react";
import { useLocation, Navigate, Outlet } from "react-router";
import { hasAuthSession } from "../../services/storage/localStorage";

export default function ProtectedRoute() {
    const location = useLocation();
    const [authenticated, setAuthenticated] = useState(hasAuthSession);

    useEffect(() => {
        const handleExpiredSession = () => setAuthenticated(false);
        window.addEventListener("darutask:session-expired", handleExpiredSession);
        return () => window.removeEventListener("darutask:session-expired", handleExpiredSession);
    }, []);

    if (!authenticated || !hasAuthSession()) {
        return (
            <Navigate to="/login" replace state={{ from: location }} />
        );
    }

    return <Outlet />;
}