import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Building2, Hammer, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, type AppRole } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { MIN_PASSWORD_LENGTH } from "@/lib/buildpilot-domain";

function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
      <section className="hidden min-h-screen flex-col justify-between bg-sidebar px-10 py-9 text-sidebar-foreground lg:flex xl:px-16">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground"><Hammer className="size-5" /></span>
          <span className="font-display text-xl font-bold">BuildPilot</span>
        </div>
        <div className="max-w-xl py-10">
          <p className="section-label text-sidebar-foreground/55">Build with control</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight xl:text-5xl">Construction work, clearly managed.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-sidebar-foreground/70">Projects, verified payments, workforce, procurement and property sales for contractors and their clients.</p>
          <div className="mt-8 flex flex-wrap gap-2 text-xs font-medium text-sidebar-foreground/75">
            <span className="rounded-sm border border-sidebar-foreground/15 px-3 py-2">Project control</span>
            <span className="rounded-sm border border-sidebar-foreground/15 px-3 py-2">Verified ledgers</span>
            <span className="rounded-sm border border-sidebar-foreground/15 px-3 py-2">Property marketplace</span>
          </div>
        </div>
        <p className="text-xs text-sidebar-foreground/50">Market estimates are indicative, not official valuations.</p>
      </section>
      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[430px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground"><Hammer className="size-5" /></span>
            <span className="font-display text-lg font-bold">BuildPilot</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

function AuthMessage({ error, success }: { error: string | null; success: string | null }) {
  if (error) return <p role="alert" className="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>;
  if (success) return <p role="status" className="rounded-md border border-success/20 bg-success/10 px-3 py-2 text-sm text-success">{success}</p>;
  return null;
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const message = await signIn(email.trim(), password);
      if (message) setError(message);
      else void navigate({ to: "/" });
    } catch {
      setError("Sign-in could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
        <p className="section-label">BuildPilot account</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">Welcome back</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to your contractor or client workspace.</p>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div className="space-y-2"><Label htmlFor="login-email">Email</Label><Input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div>
          <div className="space-y-2"><Label htmlFor="login-password">Password</Label><Input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></div>
          <div className="-mt-1 text-right"><Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">Forgot password?</Link></div>
          <AuthMessage error={error} success={null} />
          <Button type="submit" className="h-10 w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">New to BuildPilot? <Link to="/register" className="font-semibold text-primary hover:underline">Create an account</Link></p>
      </div>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<AppRole>("contractor");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const result = await signUp({ email: email.trim(), password, fullName: name.trim(), phone: phone.trim(), role });
      if (result.error) setError(result.error);
      else if (result.confirmationRequired) setSuccess("Check your email to confirm your account, then sign in.");
      else void navigate({ to: "/" });
    } catch {
      setError("Account creation could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
        <p className="section-label">Join BuildPilot</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">Create an account</h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose the workspace that fits your role.</p>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: "contractor", title: "Contractor", icon: Building2 },
              { id: "client", title: "Client / buyer", icon: UserRound },
            ] as const).map((option) => (
              <Button
                key={option.id}
                type="button"
                variant="outline"
                aria-pressed={role === option.id}
                onClick={() => setRole(option.id)}
                className={cn("h-auto min-h-20 justify-start whitespace-normal p-3 text-left", role === option.id ? "border-primary bg-primary/5" : "hover:bg-muted")}
              >
                <option.icon className={cn("size-5 shrink-0", role === option.id ? "text-primary" : "text-muted-foreground")} />
                <span className="min-w-0 text-sm font-semibold">{option.title}</span>
              </Button>
            ))}
          </div>
          <div className="space-y-2"><Label htmlFor="register-name">Full name</Label><Input id="register-name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></div>
          <div className="space-y-2"><Label htmlFor="register-phone">Phone</Label><Input id="register-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone number" /></div>
          <div className="space-y-2"><Label htmlFor="register-email">Email</Label><Input id="register-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div>
          <div className="space-y-2"><Label htmlFor="register-password">Password</Label><Input id="register-password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} /></div>
          <AuthMessage error={error} success={success} />
          <Button type="submit" className="h-10 w-full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">Already registered? <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link></p>
      </div>
    </AuthShell>
  );
}