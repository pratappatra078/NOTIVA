import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContex.jsx";

function PublicRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-white">
        Checking authentication...
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

export default PublicRoute;
