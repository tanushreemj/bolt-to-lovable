import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-kit";
import { useAuth } from "@/context/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { MIN_PASSWORD_LENGTH } from "@/lib/buildpilot-domain";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/update-password` });
    if (resetError) setError(resetError.message);
    else setSent(true);
    setBusy(false);
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg px-5 py-16">
      <PageHeader title="Reset password" description="We’ll email you a secure link to choose a new password." />
      {sent ? <p role="status" className="rounded-md border border-success/20 bg-success/10 p-4 text-sm text-success">If an account exists for that email, password reset instructions have been sent.</p> : <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-card"><div className="space-y-2"><Label htmlFor="reset-email">Email</Label><Input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</Button></form>}
      <p className="mt-5 text-sm text-muted-foreground"><Link to="/login" className="font-semibold text-primary hover:underline">Back to sign in</Link></p>
    </main>
  );
}

export function UpdatePasswordPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmation) { setError("The passwords do not match."); return; }
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else void navigate({ to: session ? "/" : "/login" });
    setBusy(false);
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg px-5 py-16">
      <PageHeader title="Choose a new password" description={`Use at least ${MIN_PASSWORD_LENGTH} characters for your BuildPilot account.`} />
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-card">
        <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" minLength={MIN_PASSWORD_LENGTH} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" minLength={MIN_PASSWORD_LENGTH} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Update password"}</Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground"><Link to="/login" className="font-semibold text-primary hover:underline">Back to sign in</Link></p>
    </main>
  );
}