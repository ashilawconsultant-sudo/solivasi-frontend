"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Session, User, AuthChangeEvent } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

interface AuthContextValue {
  /** Current Supabase session (null if not logged in) */
  session: Session | null;
  /** Convenience: current user object */
  user: User | null;
  /** True while the initial session is being resolved */
  loading: boolean;
  /** Trigger Google OAuth sign-in via Supabase */
  signInWithGoogle: () => Promise<void>;
  /** Sign out and clear the token */
  signOut: () => Promise<void>;
  /** Sign in with Email/Password */
  signInWithEmail: (e: string, p: string) => Promise<{ error: Error | null }>;
  /** Sign up with Email/Password */
  signUpWithEmail: (e: string, p: string) => Promise<{ error: Error | null }>;
}

// ────────────────────────────────────────────────────────────
// Context
// ────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signOut: async () => {},
  signInWithEmail: async () => ({ error: null }),
  signUpWithEmail: async () => ({ error: null }),
});

// ────────────────────────────────────────────────────────────
// Token helpers
// ────────────────────────────────────────────────────────────

const TOKEN_KEY = "sb_access_token";

function persistToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    console.warn("[Auth] Could not write access token to localStorage.");
  }
}

function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    console.warn("[Auth] Could not remove access token from localStorage.");
  }
}

// ────────────────────────────────────────────────────────────
// Provider Component
// ────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Central handler: called whenever a session is gained, refreshed, or lost.
   * Persists or clears the access token from localStorage accordingly.
   */
  const handleSession = useCallback((newSession: Session | null) => {
    setSession(newSession);

    if (newSession?.access_token) {
      persistToken(newSession.access_token);
    } else {
      clearToken();
    }
  }, []);

  useEffect(() => {
    // 1. Resolve the current session on mount (catches page refresh, existing sessions)
    supabase.auth.getSession().then(({ data: { session: currentSession } }: { data: { session: Session | null } }) => {
      handleSession(currentSession);
      setLoading(false);
    });

    // 2. Subscribe to all future auth state changes:
    //    SIGNED_IN, TOKEN_REFRESHED, SIGNED_OUT, USER_UPDATED, etc.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, changedSession: Session | null) => {
      console.log(`[Auth] Event: ${event}`);

      switch (event) {
        case "SIGNED_IN":
        case "TOKEN_REFRESHED":
        case "USER_UPDATED":
          handleSession(changedSession);
          break;

        case "SIGNED_OUT":
          handleSession(null);
          break;

        default:
          // Handle any other events by syncing the session state
          handleSession(changedSession);
      }
    });

    // 3. Cleanup subscription on component unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [handleSession]);

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
    if (error) {
      console.error("[Auth] Google sign-in error:", error.message);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUpWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("[Auth] Sign-out error:", error.message);
    }
    // Explicitly reset session state for dev bypass or normal logout
    handleSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signInWithGoogle,
        signOut,
        signInWithEmail,
        signUpWithEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ────────────────────────────────────────────────────────────
// Hook
// ────────────────────────────────────────────────────────────

/**
 * Access the auth context anywhere in the component tree.
 *
 * @example
 * const { user, signInWithEmail, signOut } = useAuth();
 */
export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
