import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Loader2, User } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlatform } from "@/context/PlatformContext";

export const RegisterPage: React.FC = () => {
  const { currentUser, studentName, setStudentSessionName, authLoading } =
    usePlatform();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (currentUser?.role === "admin") {
      navigate("/admin", { replace: true });
      return;
    }
    if (currentUser || studentName) {
      navigate("/notes", { replace: true });
    }
  }, [authLoading, currentUser, navigate, studentName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    setSubmitting(true);
    await setStudentSessionName(trimmed, true);
    setSubmitting(false);
    navigate("/notes", { replace: true });
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.65} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
        <div className="mb-6 text-center">
          <Badge className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em]">
            AI &amp; Data Science Student Access
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Enter <span className="text-[#B6FF00]">AIDS WALE</span>
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Enter your name to explore Semester 4 notes and download study
            materials right away.
          </p>
        </div>

        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardHeader className="border-b border-[#262626] pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4.5 w-4.5 text-[#B6FF00]" />
              Student Access
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6">
            {authLoading || currentUser || studentName ? (
              <div className="flex flex-col items-center py-8 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-[#B6FF00]" />
                <p className="mt-3 font-mono text-xs text-[#A1A1AA]">
                  Opening Explore Notes...
                </p>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="student-name">Name</Label>
                    <Input
                      id="student-name"
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoFocus
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? "Continuing..." : "Continue"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>

                <p className="mt-5 border-t border-[#262626] pt-4 text-center text-xs text-[#A1A1AA]">
                  Administrator?{" "}
                  <Link
                    to="/admin/login"
                    className="font-medium text-[#B6FF00] hover:underline"
                  >
                    Admin Portal
                  </Link>
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
