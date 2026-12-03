import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ProjectDetailPage } from "@/components/project-detail-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/projects/$id")({
  head: () => ({ meta: pageMeta("Project details", "Review project stages, budget, schedule, and completion progress.") }),
  component: ProjectDetailRoute,
});

function ProjectDetailRoute() {
  const { id } = Route.useParams();
  return <ProtectedScreen><ProjectDetailPage projectId={id} /></ProtectedScreen>;
}