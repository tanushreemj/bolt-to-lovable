import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { clientResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/clients")({
  head: () => ({ meta: pageMeta("Clients", "Manage client contacts and shared project workspaces.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={clientResource} /></ProtectedScreen>,
});