import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  role?: UserRole;
}

export default function ProtectedRoute({ children, role }: Props) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    const redirect = user?.role === "hr" ? "/hr/dashboard" : "/candidate/dashboard";
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}
