import { createFileRoute } from "@tanstack/react-router";
import { ProtectedScreen } from "@/components/protected-screen";
import { MarketRatesPage } from "@/components/market-rates-page";
import { pageMeta } from "@/lib/metadata";

export const Route = createFileRoute("/market-rates")({
  head: () => ({ meta: pageMeta("Market rates", "Estimate indicative property values using Karnataka locality rates.") }),
  component: () => <ProtectedScreen role="contractor"><MarketRatesPage /></ProtectedScreen>,
});