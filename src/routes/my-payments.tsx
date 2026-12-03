import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { PaymentsPage } from "@/components/payments-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/my-payments")({
  head: () => ({ meta: pageMeta("My payments", "View verified receipts and submit payment proof to your contractor.") }),
  component: () => <ProtectedScreen role="client"><PaymentsPage /></ProtectedScreen>,
});