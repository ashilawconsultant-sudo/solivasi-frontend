import { createClient } from "@supabase/supabase-js";

// ─────────────────────────────────────────────────────────────
// Read env vars (NEXT_PUBLIC_ prefix required for client-side)
// ─────────────────────────────────────────────────────────────
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// ─────────────────────────────────────────────────────────────
// Validation: fail loudly in development, degrade gracefully
// in production to avoid a hard 500 crash on startup.
// ─────────────────────────────────────────────────────────────
function validateEnv(): { url: string; key: string } {
  const missing: string[] = [];

  if (!supabaseUrl || supabaseUrl === "your_supabase_project_url") {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!supabaseAnonKey || supabaseAnonKey === "your_supabase_anon_key") {
    missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  // Validate URL format — must start with https://
  if (
    supabaseUrl &&
    supabaseUrl !== "your_supabase_project_url" &&
    !supabaseUrl.startsWith("https://")
  ) {
    console.error(
      `[Supabase] Invalid NEXT_PUBLIC_SUPABASE_URL: "${supabaseUrl}". ` +
      `Must be a full URL starting with https:// (e.g. https://xxxx.supabase.co). ` +
      `You may have used the publishable API key instead of the project URL.`
    );
    // Use placeholder so the app doesn't hard-crash, auth simply won't work
    return {
      url: "https://placeholder.supabase.co",
      key: supabaseAnonKey || "placeholder",
    };
  }

  if (missing.length > 0) {
    const msg =
      `[Supabase] Missing environment variable(s): ${missing.join(", ")}. ` +
      `Add them to .env.local — see README for instructions. Auth features are disabled.`;
    if (process.env.NODE_ENV === "development") {
      console.warn(msg);
    }
    return {
      url: "https://placeholder.supabase.co",
      key: "placeholder",
    };
  }

  return {
    url: supabaseUrl!,
    key: supabaseAnonKey!,
  };
}

const { url, key } = validateEnv();

/**
 * Singleton Supabase browser client.
 *
 * Used for:
 *  - Google Sign-In via Supabase Auth
 *  - onAuthStateChange listener (AuthProvider)
 *  - Retrieving access tokens for API requests
 *
 * Configured with:
 *   NEXT_PUBLIC_SUPABASE_URL  → https://<ref>.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY → eyJ...
 */
export const supabase = createClient(url, key, {
  auth: {
    // Persist the session in localStorage so it survives page refreshes
    persistSession: true,
    // Auto-refresh the token before it expires (Supabase handles this internally)
    autoRefreshToken: true,
    // Detect OAuth redirect callbacks from the URL hash
    detectSessionInUrl: true,
  },
});
