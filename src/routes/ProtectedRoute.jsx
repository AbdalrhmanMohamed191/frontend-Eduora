
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../src/context/AuthContext/AuthContext";

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const {
    isAuthenticated,
    loading,
    role
  } = useAuth();

  const location = useLocation();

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
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
