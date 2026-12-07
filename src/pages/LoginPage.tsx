import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/utils";

export const LoginPage: React.FC = () => {
  const { loginUser, loginAsAdminPreview, supabaseConfigured } = usePlatform();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"student" | "admin">("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const routeAfterAuth = (role: "student" | "admin", status: string) => {
    if (role === "admin") {
      navigate("/admin");
      return;
    }
    if (status === "approved") {
      navigate("/dashboard");
      return;
    }
    if (status === "pending") {
      navigate("/pending-approval");
      return;
    }
    navigate("/access-denied");
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await loginUser(email, password, rememberMe);
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setError(res.message);
      return;
    }
    routeAfterAuth(res.user.role, res.user.status);
  };

  const handleAdminPreviewLogin = () => {
    setError("");
    const res = loginAsAdminPreview();
    if (res.ok) {
      navigate("/admin");
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.65} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
        <div className="mb-6 text-center">
          <Badge className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em]">
            Private Cohort Access
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Sign in to <span className="text-[#B6FF00]">AIDS WALE</span>
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Approved AI &amp; Data Science members and administrators only.
          </p>
        </div>

        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardHeader className="border-b border-[#262626] pb-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#262626] bg-[#101010] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("student");
                  setError("");
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer",
                  mode === "student"
                    ? "bg-[#B6FF00] text-[#050505] font-semibold"
                    : "text-[#A1A1AA] hover:text-white"
                )}
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("admin");
                  setError("");
                }}
                className={cn(
                  "rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer",
                  mode === "admin"
                    ? "bg-[#B6FF00] text-[#050505] font-semibold"
                    : "text-[#A1A1AA] hover:text-white"
                )}
              >
                Administrator
              </button>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {error && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {mode === "student" ? (
              <form onSubmit={handleStudentSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">College Email Address</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="you@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">Password</Label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-[#B6FF00] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#A1A1AA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#B6FF00]"
                  />
                  <span>Remember my session on this browser</span>
                </label>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                >
                  <LogIn className="h-4 w-4" />
                  {submitting ? "Signing In..." : "Sign In"}
                </Button>

                <div className="rounded-xl border border-[#262626] bg-[#101010] p-3 text-[11px] leading-relaxed text-[#A1A1AA]">
                  {supabaseConfigured
                    ? "Connected to Supabase Auth. Sign in with your registered college email and password."
                    : "Frontend preview mode: Register a student application first, then approve it in the Administrator tab to test the full approved member experience."}
                </div>

                <p className="text-center text-xs text-[#A1A1AA]">
                  New to AIDS WALE?{" "}
                  <Link
                    to="/register"
                    className="font-medium text-[#B6FF00] hover:underline"
                  >
                    Apply for membership
                  </Link>
                </p>
              </form>
            ) : (
              <div className="space-y-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4.5 w-4.5 text-[#B6FF00]" />
                  Administrator Control Access
                </CardTitle>
                <p className="text-xs leading-relaxed text-[#A1A1AA]">
                  Only the authorized branch administrator may approve or reject
                  student applications, suspend members, and moderate uploaded
                  academic materials.
                </p>

                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
                  <strong>Frontend Prototype Notice:</strong> Real admin
                  authentication and authorization will be enforced server-side
                  once backend integration is connected.
                </div>

                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  onClick={handleAdminPreviewLogin}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Enter Admin Dashboard (Preview)
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

