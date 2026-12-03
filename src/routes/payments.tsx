import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { PaymentsPage } from "@/components/payments-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/payments")({
  head: () => ({ meta: pageMeta("Payments", "Record, review, and verify manual construction payments.") }),
  component: () => <ProtectedScreen role="contractor"><PaymentsPage /></ProtectedScreen>,
});