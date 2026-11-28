
import { Navigate } from "react-router-dom";
import { useAuth } from "../../src/context/AuthContext/AuthContext";


const ROLE_DASHBOARDS = {
  admin: "/admin/dashboard",
  centerOwner: "/center/dashboard",
  teacher: "/teacher/dashboard",
  student: "/student/dashboard"
};

const RoleRedirect = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const destination = ROLE_DASHBOARDS[user?.role];

  if (!destination) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Navigate to={destination} replace />;
};

export default RoleRedirect;
