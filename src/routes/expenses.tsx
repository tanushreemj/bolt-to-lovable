import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { ResourcePage } from "@/components/resource-page";
import { expensesResource } from "@/lib/resource-definitions";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/expenses")({
  head: () => ({ meta: pageMeta("Expenses", "Record project expenses by category and date.") }),
  component: () => <ProtectedScreen role="contractor"><ResourcePage resource={expensesResource} /></ProtectedScreen>,
});