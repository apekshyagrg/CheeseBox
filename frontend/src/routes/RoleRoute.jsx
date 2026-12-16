import { Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Forbidden from "../pages/Forbidden";

// <RoleRoute roles={["admin"]} /> shows the 403 page to everyone else.
// Always place it inside <ProtectedRoute />. The backend checks the role
// again on every admin request, so this is never the only protection.
export default function RoleRoute({ roles }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Forbidden />;
  }

  return <Outlet />;
}
