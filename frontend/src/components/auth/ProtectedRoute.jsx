import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { homePathFor } from "../../utils/roles";

// <ProtectedRoute />              -> any logged-in person
// <ProtectedRoute role="admin" /> -> admins only
// <ProtectedRoute role="user" />  -> regular users only
// Anyone in the wrong area is sent to their own dashboard.
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="py-24 text-center text-slate-600">Loading...</p>;
  }
  if (!user) {
    const asAdmin = location.pathname.startsWith("/admin");
    return <Navigate to={asAdmin ? "/login?as=admin" : "/login"} replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to={homePathFor(user.role)} replace state={{ denied: true }} />;
  }
  return <Outlet />;
}
