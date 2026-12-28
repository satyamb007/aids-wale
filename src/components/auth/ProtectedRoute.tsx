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
  children,
}) => {
  const { currentUser, studentName, authLoading } = usePlatform();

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

  // Admin routes strictly require authenticated database admin role
  if (requireAdmin) {
    if (!currentUser) {
      return <Navigate to="/admin/login" replace />;
    }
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

  // If authenticated as rejected/suspended user, preserve restriction
  if (
    currentUser &&
    currentUser.role !== "admin" &&
    (currentUser.status === "rejected" || currentUser.status === "suspended")
  ) {
    return (
      <Navigate
        to="/access-denied"
        state={{
          reason:
            currentUser.status === "rejected"
              ? "Your account access was restricted by the administrator."
              : "Your account is currently suspended.",
        }}
        replace
      />
    );
  }

  // Student workspace routes allow authenticated admin/user OR a student who entered their name
  if (!currentUser && !studentName) {
    return <Navigate to="/register" replace />;
  }

  return <>{children}</>;
};
