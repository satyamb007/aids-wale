import React from "react";
import { Navigate } from "react-router-dom";
import { usePlatform } from "@/context/PlatformContext";

interface ProtectedRouteProps {
  requireAdmin?: boolean;
  requireApproved?: boolean;
  allowAuthenticated?: boolean;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  requireAdmin = false,
  requireApproved = true,
  allowAuthenticated = false,
  children,
}) => {
  const { currentUser } = usePlatform();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin) {
    if (currentUser.role !== "admin") {
      return (
        <Navigate
          to="/access-denied"
          state={{ reason: "Administrator authorization is required to access this control center." }}
          replace
        />
      );
    }
    return <>{children}</>;
  }

  if (allowAuthenticated) {
    if (currentUser.status === "rejected" || currentUser.status === "suspended") {
      return (
        <Navigate
          to="/access-denied"
          state={{
            reason:
              currentUser.status === "rejected"
                ? "Your membership application was rejected by the administrator."
                : "Your account has been suspended by the administrator.",
          }}
          replace
        />
      );
    }
    return <>{children}</>;
  }

  if (requireApproved && currentUser.role !== "admin") {
    if (currentUser.status === "pending") {
      return <Navigate to="/pending-approval" replace />;
    }
    if (currentUser.status === "rejected" || currentUser.status === "suspended") {
      return (
        <Navigate
          to="/access-denied"
          state={{
            reason:
              currentUser.status === "rejected"
                ? "Your membership application was rejected. Access to private community resources is restricted."
                : "Your membership is currently suspended. Contact the administrator for reactivation.",
          }}
          replace
        />
      );
    }
  }

  return <>{children}</>;
};

