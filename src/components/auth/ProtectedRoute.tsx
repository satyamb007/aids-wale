import React from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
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
  const { currentUser, authLoading } = usePlatform();

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] text-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#B6FF00]" />
        <p className="mt-3 font-mono text-xs uppercase tracking-widest text-[#A1A1AA]">
          Verifying Session...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Navigate to={requireAdmin ? "/admin/login" : "/register"} replace />
    );
  }

  if (requireAdmin) {
    if (currentUser.role !== "admin") {
      return (
        <Navigate
          to="/access-denied"
          state={{
            reason:
              "Administrator authorization is required to access this control center.",
          }}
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
