import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { MarketplacePage } from "@/components/marketplace-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/marketplace")({
  head: () => ({ meta: pageMeta("Property marketplace", "Browse completed homes and manage listings for sale in Karnataka.") }),
  component: () => <ProtectedScreen><MarketplacePage /></ProtectedScreen>,
});