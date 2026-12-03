import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ReportsPage } from "@/components/reports-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/financial-reports")({
  head: () => ({ meta: pageMeta("Financial reports", "Review verified payments and export filtered project ledger reports.") }),
  component: () => <ProtectedScreen role="contractor"><ReportsPage /></ProtectedScreen>,
});