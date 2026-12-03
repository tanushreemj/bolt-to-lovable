import { createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/metadata";
import { ProtectedScreen } from "@/components/protected-screen";
import { DashboardPage } from "@/components/dashboard-page";

export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta("Dashboard", "Construction activity, project progress, and verified payments at a glance.") }),
  component: Index,
});

function Index() {
  return (
    <ProtectedScreen>
      <DashboardPage />
    </ProtectedScreen>
  );
}
