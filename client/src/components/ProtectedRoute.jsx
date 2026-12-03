import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const authenticated =
    window.localStorage.getItem("buildflow-token") ||
    window.localStorage.getItem("buildflow-authenticated");
  return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
