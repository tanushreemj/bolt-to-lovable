import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { AuctionsPage } from "@/components/auctions-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/my-bids")({
  head: () => ({ meta: pageMeta("My bids", "Track your current and past bids in BuildPilot property auctions.") }),
  component: () => <ProtectedScreen role="client"><AuctionsPage mineOnly /></ProtectedScreen>,
});