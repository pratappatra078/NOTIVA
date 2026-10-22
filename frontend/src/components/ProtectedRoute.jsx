import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import Spinner from "./ui/Spinner";

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Spinner className="h-8 w-8 text-indigo-600" label="Loading your session" />
                <span className="sr-only">Loading your session…</span>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return children;
}
