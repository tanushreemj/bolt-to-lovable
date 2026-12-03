import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { projectResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: pageMeta("Projects", "Manage construction project scope, budgets, schedules, and progress.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={projectResource} /></ProtectedScreen>,
});