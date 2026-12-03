import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { KeyRound, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-kit";
import { useAuth } from "@/context/auth-context";

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    const { error: updateError } = await supabase.from("profiles").update({ full_name: name.trim(), phone: phone.trim() }).eq("id", user.id);
    if (updateError) setError(updateError.message);
    else {
      await refreshProfile();
      setMessage("Profile saved.");
    }
    setBusy(false);
  }

  async function sendPasswordReset() {
    if (!user?.email) return;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: `${window.location.origin}/update-password` });
    if (resetError) setError(resetError.message);
    else setMessage("Password reset instructions were sent to your email.");
  }

  return (
    <>
      <PageHeader title="Profile" description="Manage your contact details and account security." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><UserRound className="size-4 text-primary" /> Personal details</CardTitle><CardDescription>Your role is managed separately and cannot be changed here.</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="profile-name">Full name</Label><Input id="profile-name" required value={name} onChange={(event) => setName(event.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="profile-phone">Phone</Label><Input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></div>
              <div className="space-y-2"><Label>Email</Label><Input value={user?.email ?? ""} disabled /></div>
              <div className="space-y-2"><Label>Workspace</Label><Input value={profile?.role === "contractor" ? "Contractor" : "Client / buyer"} disabled /></div>
              {message && <p role="status" className="text-sm text-success">{message}</p>}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save profile"}</Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><KeyRound className="size-4 text-primary" /> Account security</CardTitle><CardDescription>Use a secure password and verify changes through your email.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">A password reset link will be sent to your registered email address.</p>
            <Button variant="outline" onClick={() => void sendPasswordReset()}>Send password reset link</Button>
            <Button variant="ghost" onClick={() => void navigate({ to: "/settings" })}>Account settings</Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}