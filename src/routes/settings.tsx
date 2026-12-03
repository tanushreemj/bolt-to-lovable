import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { SettingsPage } from "@/components/settings-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: pageMeta("Settings", "Manage appearance and regional defaults for the BuildPilot workspace.") }),
  component: () => <ProtectedScreen><SettingsPage /></ProtectedScreen>,
});