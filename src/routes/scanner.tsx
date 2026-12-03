import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { DocumentsPage } from "@/components/documents-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/scanner")({
  head: () => ({ meta: pageMeta("Document scanner", "Upload and manually classify receipts, bills, and project files.") }),
  component: () => <ProtectedScreen role="contractor"><DocumentsPage scanner /></ProtectedScreen>,
});