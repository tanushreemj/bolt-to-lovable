import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, type AppRole } from "@/context/auth-context";
import { BuildPilotLayout } from "@/components/buildpilot-layout";

export function ProtectedScreen({ children, role }: { children: ReactNode; role?: AppRole }) {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) void navigate({ to: "/login" });
  }, [loading, session, navigate]);

  if (loading || !session) {
    return <div className="grid min-h-screen place-items-center bg-background"><LoaderCircle className="size-7 animate-spin text-primary" /></div>;
  }

  if (!profile) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-5">
        <div className="max-w-md text-center">
          <ShieldAlert className="mx-auto size-9 text-warning" />
          <h1 className="mt-4 font-display text-xl font-semibold">Account setup is incomplete</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your account is signed in, but its BuildPilot profile is not ready yet.</p>
          <Button variant="outline" className="mt-5" onClick={() => void navigate({ to: "/login" })}>Return to sign in</Button>
        </div>
      </div>
    );
  }

  if (role && profile.role !== role) {
    return (
      <BuildPilotLayout>
        <div className="mx-auto max-w-lg py-16 text-center">
          <ShieldAlert className="mx-auto size-9 text-warning" />
          <h1 className="mt-4 font-display text-xl font-semibold">This area is for {role}s</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your account does not have access to this workspace.</p>
          <Button asChild className="mt-5"><Link to="/">Go to dashboard</Link></Button>
        </div>
      </BuildPilotLayout>
    );
  }

  return <BuildPilotLayout>{children}</BuildPilotLayout>;
}