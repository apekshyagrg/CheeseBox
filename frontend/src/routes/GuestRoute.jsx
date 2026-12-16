import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { homePathFor } from "../utils/roles";

// For /login and /register. Someone who is already logged in is sent on:
// back to the page they wanted, or to their own dashboard (by role).
export default function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="p-10 text-center text-slate-600">Loading...</p>;
  }

  if (user) {
    const from = location.state?.from?.pathname;
    // Do not send a normal user straight to an admin page they cannot open
    const allowed = from && (user.role === "admin" || !from.startsWith("/admin"));
    return <Navigate to={allowed ? from : homePathFor(user.role)} replace />;
  }

  return <Outlet />;
}
