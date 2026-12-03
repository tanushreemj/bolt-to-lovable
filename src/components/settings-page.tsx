import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-kit";
import { useTheme } from "@/context/theme-context";
import { useAuth } from "@/context/auth-context";

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { profile } = useAuth();
  return (
    <>
      <PageHeader title="Settings" description="Workspace preferences for your BuildPilot account." />
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Choose a comfortable workspace contrast.</CardDescription></CardHeader>
          <CardContent><Button variant="outline" onClick={toggleTheme}>{theme === "light" ? <Moon /> : <Sun />}{theme === "light" ? "Switch to dark" : "Switch to light"}</Button></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Regional defaults</CardTitle><CardDescription>BuildPilot is configured for construction teams in Karnataka.</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-3 border-b border-border pb-3"><span className="text-muted-foreground">Currency</span><span className="font-semibold">Indian rupee (INR)</span></div>
            <div className="flex justify-between gap-3 border-b border-border pb-3"><span className="text-muted-foreground">Region</span><span className="font-semibold">Karnataka, India</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Workspace</span><span className="font-semibold capitalize">{profile?.role}</span></div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}