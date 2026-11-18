import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContex.jsx";

function PublicRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white">
        Checking authentication...
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

export default PublicRoute;
