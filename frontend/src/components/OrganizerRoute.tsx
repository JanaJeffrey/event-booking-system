
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function OrganizerRoute() {
  const { user } = useAuth();

  if (user?.role !== "ORGANIZER") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default OrganizerRoute;
