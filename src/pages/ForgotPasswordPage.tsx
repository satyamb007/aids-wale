import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlatform } from "@/context/PlatformContext";

export const ForgotPasswordPage: React.FC = () => {
  const { sendPasswordReset, supabaseConfigured } = usePlatform();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError("");
    setSubmitting(true);
    const res = await sendPasswordReset(email);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.55} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-md px-4 py-16 sm:px-6">
        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-4.5 w-4.5 text-[#B6FF00]" />
              Forgot Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-[#A1A1AA]">
                  Enter your registered college email address to initiate a
                  password reset.
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="fp-email">College Email Address</Label>
                  <Input
                    id="fp-email"
                    type="email"
                    placeholder="you@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting
                    ? "Sending Reset Request..."
                    : supabaseConfigured
                      ? "Send Password Reset Email"
                      : "Continue to Reset"}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl border border-[#B6FF00]/30 bg-[#B6FF00]/10 p-3.5 text-xs text-[#E4E4E7]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <span>
                    {supabaseConfigured ? (
                      <>
                        Password reset link sent via Supabase Auth to{" "}
                        <strong className="text-white">{email}</strong>. Open
                        the link in your inbox to set a new password.
                      </>
                    ) : (
                      <>
                        Frontend preview recovery ready for{" "}
                        <strong className="text-white">{email}</strong>.
                      </>
                    )}
                  </span>
                </div>
                {!supabaseConfigured && (
                  <Button
                    className="w-full"
                    onClick={() =>
                      navigate("/reset-password", { state: { email } })
                    }
                  >
                    Open Password Reset Screen
                  </Button>
                )}
              </div>
            )}

            <Link
              to="/register"
              className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Apply for Membership
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

