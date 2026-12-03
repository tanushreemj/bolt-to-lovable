import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ProfilePage } from "@/components/profile-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: pageMeta("Profile", "Update your BuildPilot contact details and account security.") }),
  component: () => <ProtectedScreen><ProfilePage /></ProtectedScreen>,
});