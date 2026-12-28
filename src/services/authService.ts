import { BRANCH_NAME } from "@/data/curriculum";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export interface SupabaseSignUpInput {
  fullName: string;
  email: string;
  studentId: string;
  division: string;
  academicYear: string;
  password: string;
}

export const authService = {
  isReady(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async signUp(input: SupabaseSignUpInput) {
    if (!supabase) {
      return {
        ok: false as const,
        message:
          "Supabase publishable key is not configured yet in .env.local.",
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: input.fullName.trim(),
          student_id: input.studentId.trim().toUpperCase(),
          branch: BRANCH_NAME,
          division: input.division,
          academic_year: input.academicYear,
          role: "student",
          status: "pending",
        },
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes("database error saving new user")) {
        return {
          ok: false as const,
          message:
            "Registration could not be completed. This Student ID / PRN may already be registered, or registrations are currently paused.",
        };
      }
      return { ok: false as const, message: error.message };
    }

    // Supabase returns an empty identities array when email already exists (anti-enumeration)
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return {
        ok: false as const,
        message:
          "An account with this college email is already registered.",
      };
    }

    return { ok: true as const, data };
  },

  async signIn(email: string, password: string) {
    if (!supabase) {
      return {
        ok: false as const,
        message:
          "Supabase publishable key is not configured yet in .env.local.",
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      if (error.message.toLowerCase().includes("database error saving new user")) {
        return {
          ok: false as const,
          message:
            "Registration could not be completed. This Student ID / PRN may already be registered, or registrations are currently paused.",
        };
      }
      return { ok: false as const, message: error.message };
    }

    // Supabase returns an empty identities array when email already exists (anti-enumeration)
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return {
        ok: false as const,
        message:
          "An account with this college email is already registered.",
      };
    }

    return { ok: true as const, data };
  },

  async sendPasswordReset(email: string) {
    if (!supabase) {
      return {
        ok: false as const,
        message:
          "Supabase publishable key is not configured yet in .env.local.",
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );

    if (error) {
      return { ok: false as const, message: error.message };
    }

    return { ok: true as const };
  },

  async updatePassword(newPassword: string) {
    if (!supabase) {
      return {
        ok: false as const,
        message:
          "Supabase publishable key is not configured yet in .env.local.",
      };
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return { ok: false as const, message: error.message };
    }

    return { ok: true as const };
  },

  async signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  async exchangeCodeForSession(code: string) {
    if (!supabase) {
      return {
        ok: false as const,
        message: "Supabase client is not configured.",
      };
    }
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return { ok: false as const, message: error.message };
    }
    return { ok: true as const, data };
  },

  async signInWithGoogleAdmin() {
    if (!supabase) {
      return {
        ok: false as const,
        message:
          "Supabase publishable key is not configured yet in .env.local.",
      };
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?intent=admin`,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    if (error) {
      return { ok: false as const, message: error.message };
    }

    return { ok: true as const, data };
  },

  async sendMemberReauthLink(email: string) {
    if (!supabase) {
      return {
        ok: false as const,
        message:
          "Supabase publishable key is not configured yet in .env.local.",
      };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { ok: false as const, message: error.message };
    }

    return { ok: true as const };
  },
};

