import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ClientDetailPage } from "@/components/client-detail-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/clients/$id")({
  head: () => ({ meta: pageMeta("Client details", "Review a client’s shared projects and verified payment ledger.") }),
  component: ClientDetailRoute,
});

function ClientDetailRoute() {
  const { id } = Route.useParams();
  return <ProtectedScreen role="contractor"><ClientDetailPage clientId={id} /></ProtectedScreen>;
}