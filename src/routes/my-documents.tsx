import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { DocumentsPage } from "@/components/documents-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/my-documents")({
  head: () => ({ meta: pageMeta("My documents", "Open documents shared to your client workspace.") }),
  component: () => <ProtectedScreen role="client"><DocumentsPage /></ProtectedScreen>,
});