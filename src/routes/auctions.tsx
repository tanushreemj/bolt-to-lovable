import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { AuctionsPage } from "@/components/auctions-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/auctions")({
  head: () => ({ meta: pageMeta("Auction management", "Manage property auctions, bids, reserve checks, and verified sales.") }),
  component: () => <ProtectedScreen role="contractor"><AuctionsPage /></ProtectedScreen>,
});