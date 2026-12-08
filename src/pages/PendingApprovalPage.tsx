import React from "react";
import { Link, Navigate } from "react-router-dom";
import { Clock, LogOut, ShieldCheck } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";
import { formatDisplayDate } from "@/lib/format";

export const PendingApprovalPage: React.FC = () => {
  const { currentUser, logout } = usePlatform();

  if (currentUser?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }
  if (currentUser?.status === "approved") {
    return <Navigate to="/dashboard" replace />;
  }
  if (currentUser && (currentUser.status === "rejected" || currentUser.status === "suspended")) {
    return <Navigate to="/access-denied" replace />;
  }

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.65} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-xl px-4 py-16 sm:px-6">
        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#B6FF00]/35 bg-[#B6FF00]/10 text-[#B6FF00]">
              <Clock className="h-7 w-7" />
            </div>

            <Badge className="mb-3 font-mono text-[10px] uppercase tracking-widest">
              Status: Pending Administrator Approval
            </Badge>

            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Application Under Review
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              Your application has been submitted successfully. Your account is
              waiting for administrator approval.
            </p>

            {currentUser && (
              <div className="mt-6 rounded-xl border border-[#262626] bg-[#101010] p-4 text-left text-xs">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <span className="text-[#71717A]">Applicant Name</span>
                    <p className="mt-0.5 font-medium text-white">
                      {currentUser.fullName}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#71717A]">PRN / Student ID</span>
                    <p className="mt-0.5 font-mono text-white">
                      {currentUser.studentId}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#71717A]">Branch &amp; Division</span>
                    <p className="mt-0.5 text-white">
                      {currentUser.branch} · {currentUser.division}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#71717A]">Submitted On</span>
                    <p className="mt-0.5 text-white">
                      {formatDisplayDate(currentUser.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button variant="secondary" asChild>
                <Link to="/">Return to Home</Link>
              </Button>
              {currentUser ? (
                <Button variant="outline" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/register">
                    <ShieldCheck className="h-4 w-4" />
                    Apply for Membership
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

