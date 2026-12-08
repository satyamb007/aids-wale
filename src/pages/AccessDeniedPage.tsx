import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ShieldOff } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";

export const AccessDeniedPage: React.FC = () => {
  const { currentUser, logout } = usePlatform();
  const location = useLocation();
  const reasonFromState = (location.state as { reason?: string } | null)?.reason;

  const reason =
    reasonFromState ??
    (currentUser?.status === "rejected"
      ? "Your membership application was rejected by the administrator."
      : currentUser?.status === "suspended"
        ? "Your account has been suspended by the administrator."
        : "You do not have permission to view this private community resource.");

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.45} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-lg px-4 py-16 sm:px-6">
        <Card className="border-red-500/30 bg-[#121212]/95 backdrop-blur-xl">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/35 bg-red-500/10 text-red-400">
              <ShieldOff className="h-7 w-7" />
            </div>

            <Badge
              variant="secondary"
              className="mb-3 border-red-500/30 bg-red-500/10 font-mono text-[10px] uppercase tracking-widest text-red-300"
            >
              Access Restricted
            </Badge>

            <h1 className="font-display text-2xl font-bold tracking-tight">
              Access Denied
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              {reason}
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button variant="secondary" asChild>
                <Link to="/">Go to Landing Page</Link>
              </Button>
              {currentUser ? (
                <Button variant="outline" onClick={logout}>
                  Sign Out
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/register">Apply for Membership</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

