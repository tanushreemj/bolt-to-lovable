import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "contractor" | "client";

export interface BuildPilotProfile {
  id: string;
  full_name: string;
  phone: string;
  avatar_url: string | null;
  role: AppRole;
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: BuildPilotProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (input: { email: string; password: string; fullName: string; phone: string; role: AppRole }) => Promise<{ error: string | null; confirmationRequired: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

function friendlyAuthError(message: string) {
  if (message.includes("already registered")) return "An account with this email already exists. Try signing in.";
  if (message.includes("Invalid login credentials")) return "The email or password is not correct.";
  if (message.includes("at least")) return "Choose a longer password.";
  if (message.includes("rate limit")) return "Too many attempts. Please wait a moment and try again.";
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<BuildPilotProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    await supabase.rpc("claim_legacy_user");
    const [profileResult, roleResult] = await Promise.all([
      supabase.from("profiles").select("id,full_name,phone,avatar_url").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
    ]);
    const role = roleResult.data?.role;
    if (profileResult.data && (role === "contractor" || role === "client")) {
      setProfile({ ...profileResult.data, role });
    } else {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const applySession = async (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession?.user) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        await loadProfile(nextSession.user.id);
      } catch {
        setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void supabase.auth.getSession().then(({ data }) => applySession(data.session)).catch(() => {
      if (active) setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void Promise.resolve().then(() => applySession(nextSession));
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? friendlyAuthError(error.message) : null;
  }, []);

  const signUp = useCallback(async ({ email, password, fullName, phone, role }: {
    email: string; password: string; fullName: string; phone: string; role: AppRole;
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: { full_name: fullName, phone, role },
      },
    });
    return {
      error: error ? friendlyAuthError(error.message) : null,
      confirmationRequired: !error && !data.session,
    };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const refreshProfile = useCallback(async () => {
    const userId = session?.user.id;
    if (userId) await loadProfile(userId);
  }, [session, loadProfile]);

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, profile, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}