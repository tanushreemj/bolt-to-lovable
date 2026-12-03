import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { VisitsPage } from "@/components/visits-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/visits")({
  head: () => ({ meta: pageMeta("Property visits", "Schedule property viewings and manage visit requests.") }),
  component: () => <ProtectedScreen><VisitsPage /></ProtectedScreen>,
});