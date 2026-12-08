import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { ConstellationGrid } from "@/components/constellation-grid";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { authService } from "@/services/authService";
import { supabaseDataService } from "@/services/supabaseDataService";

export const AuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [state, setState] = useState<"verifying" | "confirmed" | "error">(
    "verifying"
  );
  const [message, setMessage] = useState(
    "Verifying your Supabase email confirmation..."
  );

  useEffect(() => {
    let active = true;

    const handleCallback = async () => {
      if (!supabase) {
        if (!active) return;
        setState("error");
        setMessage(
          "Supabase client is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local."
        );
        return;
      }

      const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
      );
      const errorDesc =
        searchParams.get("error_description") ??
        hashParams.get("error_description") ??
        searchParams.get("error") ??
        hashParams.get("error");

      if (errorDesc) {
        if (!active) return;
        setState("error");
        setMessage(decodeURIComponent(errorDesc));
        return;
      }

      const code = searchParams.get("code");
      const type = searchParams.get("type") ?? hashParams.get("type");
      const intent = searchParams.get("intent");

      if (code) {
        const res = await authService.exchangeCodeForSession(code);
        if (!active) return;
        if (!res.ok) {
          setState("error");
          setMessage(res.message);
          return;
        }
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;

      if (error) {
        setState("error");
        setMessage(error.message);
        return;
      }

      const user = data.session?.user;
      if (!user) {
        setState("confirmed");
        setMessage(
          "Email verified. Please sign in with your college email and password to check your approval status."
        );
        return;
      }

      // Always resolve role & status from public.profiles (never user_metadata)
      const { profile, error: profileError } =
        await supabaseDataService.fetchProfileById(user.id);
      if (!active) return;

      if (profileError) {
        if (intent === "admin") {
          await authService.signOut();
        }
        if (!active) return;
        setState("error");
        setMessage(
          `Database profile lookup failed (${profileError}). Ensure the Supabase schema migration has been executed.`
        );
        return;
      }

      if (intent === "admin" && profile?.role !== "admin") {
        await authService.signOut();
        if (!active) return;
        navigate("/access-denied", {
          replace: true,
          state: {
            reason:
              "Access denied. This Google account is not authorized as the AIDS WALE administrator.",
          },
        });
        return;
      }

      setState("confirmed");
      setMessage("Email verified successfully. Redirecting to your account...");

      window.setTimeout(() => {
        if (!active) return;
        if (type === "recovery") {
          navigate("/reset-password", { replace: true });
          return;
        }
        if (profile?.role === "admin") {
          navigate("/admin", { replace: true });
        } else if (profile?.status === "approved") {
          navigate("/dashboard", { replace: true });
        } else if (
          profile?.status === "rejected" ||
          profile?.status === "suspended"
        ) {
          navigate("/access-denied", { replace: true });
        } else {
          navigate("/pending-approval", { replace: true });
        }
      }, 900);
    };

    handleCallback();

    return () => {
      active = false;
    };
  }, [navigate, searchParams]);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      <ConstellationGrid intensity={0.65} spacing={55} connectionDistance={75} />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-md px-4 py-16 sm:px-6">
        <Card className="bg-[#121212]/95 backdrop-blur-xl">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#262626] bg-[#101010]">
              {state === "verifying" && (
                <Loader2 className="h-7 w-7 animate-spin text-[#B6FF00]" />
              )}
              {state === "confirmed" && (
                <CheckCircle2 className="h-7 w-7 text-[#B6FF00]" />
              )}
              {state === "error" && (
                <AlertCircle className="h-7 w-7 text-red-400" />
              )}
            </div>

            <Badge
              variant={state === "error" ? "secondary" : "default"}
              className="mb-3 font-mono text-[10px] uppercase tracking-widest"
            >
              {state === "verifying"
                ? "Verifying Confirmation"
                : state === "confirmed"
                  ? "Email Confirmed"
                  : "Verification Error"}
            </Badge>

            <h1 className="font-display text-2xl font-bold tracking-tight">
              {state === "verifying"
                ? "Confirming Your Account"
                : state === "confirmed"
                  ? "Verification Complete"
                  : "Could Not Verify Link"}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              {message}
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild>
                <Link to="/register">Apply for Membership</Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link to="/">Home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
