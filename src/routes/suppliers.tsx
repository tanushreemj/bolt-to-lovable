import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { suppliersResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/suppliers")({
  head: () => ({ meta: pageMeta("Suppliers", "Maintain your private directory of construction suppliers.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={suppliersResource} /></ProtectedScreen>,
});