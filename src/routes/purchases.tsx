import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { purchasesResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/purchases")({
  head: () => ({ meta: pageMeta("Purchases", "Record material quantities, supplier orders, and project costs.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={purchasesResource} /></ProtectedScreen>,
});