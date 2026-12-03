import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { DocumentsPage } from "@/components/documents-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/documents")({
  head: () => ({ meta: pageMeta("Documents", "Store project files privately and share selected documents with clients.") }),
  component: () => <ProtectedScreen role="contractor"><DocumentsPage /></ProtectedScreen>,
});