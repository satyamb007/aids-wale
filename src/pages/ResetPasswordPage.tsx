import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, KeyRound } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlatform } from "@/context/PlatformContext";

export const ResetPasswordPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPasswordForEmail, supabaseConfigured } = usePlatform();

  const prefilledEmail =
    (location.state as { email?: string } | null)?.email ?? "";

  const [email, setEmail] = useState(prefilledEmail);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    const res = await resetPasswordForEmail(email, newPassword);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate("/login");
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.55} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-md px-4 py-16 sm:px-6">
        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4.5 w-4.5 text-[#B6FF00]" />
              Reset Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!supabaseConfigured && (
                <div className="space-y-1.5">
                  <Label htmlFor="rp-email">College Email Address</Label>
                  <Input
                    id="rp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    required
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="rp-pass">New Password</Label>
                <div className="relative">
                  <Input
                    id="rp-pass"
                    type={showPass ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <PasswordStrength password={newPassword} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rp-confirm">Confirm New Password</Label>
                <Input
                  id="rp-confirm"
                  type={showPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Updating Password..." : "Update Password"}
              </Button>
            </form>

            <p className="mt-4 text-center text-xs text-[#A1A1AA]">
              <Link to="/login" className="text-[#B6FF00] hover:underline">
                Return to Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

