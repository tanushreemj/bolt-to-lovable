import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ReportsPage } from "@/components/reports-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: pageMeta("Reports", "Review verified payments and export a date-filtered ledger.") }),
  component: () => <ProtectedScreen role="contractor"><ReportsPage /></ProtectedScreen>,
});