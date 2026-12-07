import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const PLACEHOLDER_KEY = "PASTE_MY_SUPABASE_PUBLISHABLE_KEY_HERE";

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";

/**
 * True only when both VITE_SUPABASE_URL and a real VITE_SUPABASE_ANON_KEY
 * (publishable / anon key, never service-role) are present in .env.local.
 */
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseUrl.startsWith("https://") &&
    supabaseAnonKey &&
    supabaseAnonKey !== PLACEHOLDER_KEY
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add your publishable anon key to VITE_SUPABASE_ANON_KEY in .env.local and restart the dev server."
    );
  }
  return supabase;
}

export async function verifySupabaseAuthConnection(): Promise<{
  connected: boolean;
  status: "connected" | "missing_key" | "error";
  message: string;
}> {
  if (!supabase) {
    return {
      connected: false,
      status: "missing_key",
      message:
        "Awaiting VITE_SUPABASE_ANON_KEY in .env.local (placeholder detected).",
    };
  }

  try {
    const { error } = await supabase.auth.getSession();
    if (error) {
      return {
        connected: false,
        status: "error",
        message: error.message,
      };
    }
    return {
      connected: true,
      status: "connected",
      message: "Supabase Auth client initialized and reachable.",
    };
  } catch (err) {
    return {
      connected: false,
      status: "error",
      message:
        err instanceof Error ? err.message : "Failed to reach Supabase Auth.",
    };
  }
}

