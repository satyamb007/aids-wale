import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { usePlatform } from "@/context/PlatformContext";
import { BRANCH_NAME } from "@/data/curriculum";
import { authService } from "@/services/authService";

export const RegisterPage: React.FC = () => {
  const {
    settings,
    registerStudent,
    supabaseConfigured,
    currentUser,
    authLoading,
  } = usePlatform();
  const navigate = useNavigate();

  // Wait for Supabase session restoration before deciding which page to show
  useEffect(() => {
    if (!authLoading && currentUser) {
      if (currentUser.role === "admin") navigate("/admin", { replace: true });
      else if (currentUser.status === "approved")
        navigate("/dashboard", { replace: true });
      else if (currentUser.status === "pending")
        navigate("/pending-approval", { replace: true });
      else navigate("/access-denied", { replace: true });
    }
  }, [authLoading, currentUser, navigate]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [division, setDivision] = useState(
    settings.allowedDivisions[2] ?? "SE-AIDS-A"
  );
  const [academicYear, setAcademicYear] = useState(
    settings.academicYears[0] ?? "2026-27"
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Secure session-restore modal (only for expired/cleared sessions)
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreEmail, setRestoreEmail] = useState("");
  const [restoreSending, setRestoreSending] = useState(false);
  const [restoreSent, setRestoreSent] = useState(false);
  const [restoreError, setRestoreError] = useState("");

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (fullName.trim().length < 3) {
      setError("Please enter your full name (at least 3 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid college email address.");
      return;
    }
    const normalizedPrn = studentId.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{4,32}$/.test(normalizedPrn)) {
      setError(
        "Student ID / PRN must be 4–32 characters using letters, numbers, hyphens, or underscores."
      );
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const result = await registerStudent({
      fullName,
      email,
      studentId,
      division,
      academicYear,
      password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    navigate("/pending-approval");
  };

  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestoreError("");
    setRestoreSent(false);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(restoreEmail.trim())) {
      setRestoreError("Please enter your registered college email address.");
      return;
    }

    setRestoreSending(true);
    const res = await authService.sendMemberReauthLink(restoreEmail);
    setRestoreSending(false);

    if (!res.ok) {
      setRestoreError(res.message);
      return;
    }

    setRestoreSent(true);
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.65} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto flex max-w-2xl flex-col px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <Badge className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em]">
            Class-Specific Membership Application
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Join <span className="text-[#B6FF00]">AIDS WALE</span>
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Exclusively for verified AI &amp; Data Science students of our
            college.
          </p>
        </div>

        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardHeader className="border-b border-[#262626] pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserPlus className="h-4.5 w-4.5 text-[#B6FF00]" />
              Student Registration
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6">
            {authLoading || currentUser ? (
              <div className="flex flex-col items-center py-10 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-[#B6FF00]" />
                <p className="mt-3 font-mono text-xs text-[#A1A1AA]">
                  Restoring your membership session...
                </p>
              </div>
            ) : (
              <>
                {!settings.registrationOpen && (
                  <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      New registrations are currently paused by the administrator.
                    </span>
                  </div>
                )}

                {error && (
                  <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleApplySubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="reg-name">Full Name</Label>
                      <Input
                        id="reg-name"
                        placeholder="Enter your full official name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reg-email">College Email Address</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="name@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reg-prn">Student ID / PRN</Label>
                      <Input
                        id="reg-prn"
                        placeholder="e.g. PRN2026AIDS042"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reg-branch">Branch (Restricted)</Label>
                      <div className="relative">
                        <Input
                          id="reg-branch"
                          value={BRANCH_NAME}
                          readOnly
                          disabled
                          className="pr-9 text-[#B6FF00] opacity-90"
                        />
                        <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B6FF00]" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reg-division">Class / Division</Label>
                      <Select
                        id="reg-division"
                        value={division}
                        onChange={(e) => setDivision(e.target.value)}
                      >
                        {settings.allowedDivisions.map((div) => (
                          <option key={div} value={div} className="bg-[#121212]">
                            {div}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="reg-year">Academic Year</Label>
                      <Select
                        id="reg-year"
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                      >
                        {settings.academicYears.map((yr) => (
                          <option key={yr} value={yr} className="bg-[#121212]">
                            {yr}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="reg-pass">Password</Label>
                      <div className="relative">
                        <Input
                          id="reg-pass"
                          type={showPassword ? "text" : "password"}
                          placeholder="Minimum 8 characters"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pr-10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <PasswordStrength password={password} />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="reg-confirm">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          id="reg-confirm"
                          type={showConfirm ? "text" : "password"}
                          placeholder="Re-enter your password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pr-10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm((s) => !s)}
                          aria-label={
                            showConfirm ? "Hide password" : "Show password"
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
                        >
                          {showConfirm ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#262626] bg-[#101010] p-3.5 text-xs text-[#A1A1AA]">
                    Every application is reviewed manually by the class
                    administrator before access to private notes and community
                    features is granted.
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={!settings.registrationOpen || submitting}
                  >
                    {submitting
                      ? supabaseConfigured
                        ? "Creating Supabase Account..."
                        : "Submitting Application..."
                      : "Submit Membership Application"}
                  </Button>
                </form>

                <div className="mt-5 flex flex-col items-center gap-2 border-t border-[#262626] pt-4 text-center text-xs text-[#A1A1AA]">
                  <button
                    type="button"
                    onClick={() => {
                      setRestoreOpen(true);
                      setRestoreError("");
                      setRestoreSent(false);
                    }}
                    className="font-medium text-[#B6FF00] hover:underline cursor-pointer"
                  >
                    Session expired or cleared browser data? Restore access
                  </button>
                  <p>
                    Administrator?{" "}
                    <Link
                      to="/admin/login"
                      className="font-medium text-white hover:text-[#B6FF00] hover:underline"
                    >
                      Admin Portal
                    </Link>
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Secure Email Re-Authentication Dialog (only for existing accounts) */}
      <Dialog open={restoreOpen} onOpenChange={setRestoreOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-4.5 w-4.5 text-[#B6FF00]" />
              Restore Member Session
            </DialogTitle>
            <DialogDescription>
              Enter your registered college email to receive a one-time
              verification link. Access is granted only after Supabase verifies
              your email and membership status.
            </DialogDescription>
          </DialogHeader>

          {restoreSent ? (
            <div className="mt-2 space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#B6FF00]/35 bg-[#B6FF00]/10 p-3.5 text-xs text-[#E4E4E7]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                <span>
                  Verification link sent to{" "}
                  <strong className="text-white">{restoreEmail}</strong>. Open
                  the link in your inbox to return directly to your account.
                </span>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => setRestoreOpen(false)}
              >
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleRestoreSubmit} className="mt-2 space-y-4">
              {restoreError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{restoreError}</span>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="restore-email">Registered College Email</Label>
                <Input
                  id="restore-email"
                  type="email"
                  placeholder="name@college.edu"
                  value={restoreEmail}
                  onChange={(e) => setRestoreEmail(e.target.value)}
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={restoreSending}
              >
                {restoreSending
                  ? "Sending Verification Link..."
                  : "Send Verification Link"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
