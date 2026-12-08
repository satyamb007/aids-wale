import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlatform } from "@/context/PlatformContext";
import { authService } from "@/services/authService";

export const AdminLoginPage: React.FC = () => {
  const { currentUser, authLoading, logout, supabaseConfigured } =
    usePlatform();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && currentUser?.role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [authLoading, currentUser, navigate]);

  const handleGoogleLogin = async () => {
    setError("");
    setSubmitting(true);
    const res = await authService.signInWithGoogleAdmin();
    if (!res.ok) {
      setSubmitting(false);
      setError(res.message);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.65} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
        <div className="mb-6 text-center">
          <Badge className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em]">
            Owner Access Only
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Admin <span className="text-[#B6FF00]">Portal</span>
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Restricted to the authorized AIDS WALE administrator account.
          </p>
        </div>

        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardHeader className="border-b border-[#262626] pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4.5 w-4.5 text-[#B6FF00]" />
              Administrator Sign In
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6">
            {authLoading ? (
              <div className="flex flex-col items-center py-6 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-[#B6FF00]" />
                <p className="mt-3 font-mono text-xs text-[#A1A1AA]">
                  Checking session...
                </p>
              </div>
            ) : currentUser && currentUser.role !== "admin" ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/35 bg-red-500/10 text-red-400">
                  <ShieldOff className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Access Denied
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    The currently signed-in account ({currentUser.email}) does
                    not have administrator privileges.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => void logout()}
                  >
                    Sign Out
                  </Button>
                  <Button variant="secondary" className="flex-1" asChild>
                    <Link to="/">Return Home</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  disabled={submitting || !supabaseConfigured}
                  onClick={handleGoogleLogin}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                    >
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                  )}
                  {submitting ? "Redirecting to Google..." : "Continue with Google"}
                </Button>

                <div className="rounded-xl border border-[#262626] bg-[#101010] p-3 text-[11px] leading-relaxed text-[#A1A1AA]">
                  Google authentication alone does not grant admin privileges.
                  Server-side authorization verifies{" "}
                  <span className="font-mono text-white">
                    profiles.role = &apos;admin&apos;
                  </span>{" "}
                  via PostgreSQL Row Level Security.
                </div>

                <p className="text-center text-xs text-[#A1A1AA]">
                  Student member?{" "}
                  <Link
                    to="/register"
                    className="font-medium text-[#B6FF00] hover:underline"
                  >
                    Apply for Membership
                  </Link>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
