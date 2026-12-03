import { useCallback, useEffect, useState } from "react";
import {
  Activity, ArrowLeftRight, Bell, Building2, ClipboardList, FileBarChart2,
  FileText, Gavel, HardHat, Hammer, Home, Menu, Moon, Package, Receipt,
  Settings, Sun, Users, X, LogOut, MapPinned, BriefcaseBusiness,
} from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth, type AppRole } from "@/context/auth-context";
import { useTheme } from "@/context/theme-context";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

type NavEntry = { to: string; label: string; icon: typeof Home };
type NavGroup = { label: string; items: NavEntry[] };

const contractorGroups: NavGroup[] = [
  { label: "Workspace", items: [
    { to: "/", label: "Dashboard", icon: Activity },
    { to: "/projects", label: "Projects", icon: Building2 },
    { to: "/clients", label: "Clients", icon: Users },
    { to: "/payments", label: "Payments", icon: ArrowLeftRight },
  ] },
  { label: "Operations", items: [
    { to: "/workforce", label: "Workforce", icon: HardHat },
    { to: "/attendance", label: "Attendance", icon: ClipboardList },
    { to: "/wage-payments", label: "Worker payments", icon: Receipt },
    { to: "/materials", label: "Materials & buying", icon: Package },
    { to: "/expenses", label: "Expenses", icon: Receipt },
    { to: "/documents", label: "Documents", icon: FileText },
  ] },
  { label: "Property sales", items: [
    { to: "/marketplace", label: "Property listings", icon: Home },
    { to: "/visits", label: "Property visits", icon: MapPinned },
    { to: "/auctions", label: "Auctions", icon: Gavel },
    { to: "/market-rates", label: "Market rates", icon: ClipboardList },
  ] },
  { label: "Insights", items: [
    { to: "/financial-reports", label: "Financial reports", icon: FileBarChart2 },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/settings", label: "Settings", icon: Settings },
    { to: "/profile", label: "Profile", icon: BriefcaseBusiness },
  ] },
];

const clientGroups: NavGroup[] = [
  { label: "My workspace", items: [
    { to: "/", label: "Dashboard", icon: Activity },
    { to: "/my-projects", label: "My projects", icon: Building2 },
    { to: "/my-payments", label: "My payments", icon: ArrowLeftRight },
  ] },
  { label: "Property", items: [
    { to: "/marketplace", label: "Property marketplace", icon: Home },
    { to: "/my-bids", label: "My bids", icon: Gavel },
    { to: "/visits", label: "Visit requests", icon: MapPinned },
    { to: "/my-documents", label: "My documents", icon: FileText },
  ] },
  { label: "Account", items: [
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/profile", label: "Profile", icon: BriefcaseBusiness },
  ] },
];

function Sidebar({ role, onNavigate }: { role: AppRole; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const groups = role === "contractor" ? contractorGroups : clientGroups;
  const { profile } = useAuth();
  const { signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-[72px] items-center gap-3 border-b border-sidebar-foreground/10 px-5">
        <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground"><Hammer className="size-5" /></span>
        <div className="min-w-0">
          <p className="font-display text-lg font-bold leading-tight">BuildPilot</p>
          <p className="mt-0.5 text-xs capitalize text-sidebar-foreground/60">{role} workspace</p>
        </div>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-bold uppercase text-sidebar-foreground/45">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                      active ? "bg-sidebar-foreground/10 text-sidebar-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-foreground/5 hover:text-sidebar-foreground",
                    )}
                  >
                    <item.icon className="size-[17px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {active && <span className="ml-auto h-5 w-0.5 rounded-full bg-primary" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-foreground/10 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-md px-3 py-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-foreground/10 text-xs font-bold">
            {profile?.full_name.slice(0, 1).toUpperCase() || "B"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{profile?.full_name || "BuildPilot user"}</p>
            <p className="truncate text-xs text-sidebar-foreground/55">{profile?.role === "client" ? "Client / buyer" : "Contractor"}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1">
          <Button variant="ghost" size="sm" className="justify-start text-sidebar-foreground/75 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground" onClick={toggleTheme}>
            {theme === "light" ? <Moon /> : <Sun />}{theme === "light" ? "Dark" : "Light"}
          </Button>
          <Button variant="ghost" size="sm" className="justify-start text-sidebar-foreground/75 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground" onClick={() => void signOut()}>
            <LogOut /> Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}

export function BuildPilotLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile } = useAuth();
  const role = profile?.role ?? "client";

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block"><Sidebar role={role} /></aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-foreground/40" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[min(84vw,280px)] shadow-xl"><Sidebar role={role} onNavigate={() => setMobileOpen(false)} /></aside>
          <Button variant="secondary" size="icon" className="absolute left-[min(calc(84vw+0.5rem),18rem)] top-3" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X /></Button>
        </div>
      )}
      <div className="min-w-0 lg:col-start-2">
        <header className="sticky top-0 z-20 flex h-[60px] items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur lg:px-8">
          <Button variant="ghost" size="icon" aria-label="Open navigation" className="lg:hidden" onClick={() => setMobileOpen(true)}><Menu /></Button>
          <span className="section-label hidden sm:block">Construction operations</span>
          <div className="flex-1" />
          <NotificationBell />
        </header>
        <main className="mx-auto min-h-[calc(100vh-60px)] w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function NotificationBell() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const refresh = useCallback(async () => {
    if (!user) return;
    const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    setUnread(count ?? 0);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    void refresh();
    const channel = supabase.channel(`buildpilot-notifications-${user.id}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => { void refresh(); })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => { void refresh(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [user, refresh]);

  return (
    <Link to="/notifications" className="relative grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}>
      <Bell className="size-[18px]" />
      {unread > 0 && <span className="absolute right-0.5 top-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">{unread > 9 ? "9+" : unread}</span>}
    </Link>
  );
}