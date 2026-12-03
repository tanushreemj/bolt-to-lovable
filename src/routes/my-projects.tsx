import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { projectResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/my-projects")({
  head: () => ({ meta: pageMeta("My projects", "View project schedules, agreement values, and completion progress.") }),
  component: () => <ProtectedScreen role="client"><ResourcePage resource={{ ...projectResource, canCreate: false, canEdit: false, canDelete: false }} /></ProtectedScreen>,
});