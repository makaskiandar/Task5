
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";

function AdminRoute() {
  const { user, loading, isAdmin, adminLoading } = useAuth();

  if (loading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf7f2]">
        <p className="text-sm tracking-widest text-[#ad8950]">
          VERIFYING ADMIN ACCESS...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
