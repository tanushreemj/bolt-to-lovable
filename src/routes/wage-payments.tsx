import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { workerPaymentsResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/wage-payments")({
  head: () => ({ meta: pageMeta("Worker payments", "Record worker wages paid by date and payment method.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={workerPaymentsResource} /></ProtectedScreen>,
});