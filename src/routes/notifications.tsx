import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { NotificationsPage } from "@/components/notifications-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: pageMeta("Notifications", "Read updates about your BuildPilot projects, payments, and property activity.") }),
  component: () => <ProtectedScreen><NotificationsPage /></ProtectedScreen>,
});