import { useEffect, useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MetricTile, PageHeader } from "@/components/page-kit";
import { ResourcePage } from "@/components/resource-page";
import { marketRatesResource } from "@/lib/resource-definitions";
import { estimateMarketValue } from "@/lib/buildpilot-domain";
import { formatINR, labelFor } from "@/lib/format";

type RateRow = { id: string; district: string; locality: string; property_type: string; rate_min: number; rate_avg: number; rate_max: number; source_note: string };

export function MarketRatesPage() {
  const [rates, setRates] = useState<RateRow[]>([]);
  const [rateId, setRateId] = useState("");
  const [area, setArea] = useState("1200");

  useEffect(() => {
    let active = true;
    void supabase.from("market_rates").select("*").order("district").then(({ data }) => {
      if (active) {
        const rows = (data ?? []) as RateRow[];
        setRates(rows);
        if (rows[0]) setRateId(rows[0].id);
      }
    });
    return () => { active = false; };
  }, []);

  const selected = rates.find((rate) => rate.id === rateId) ?? null;
  const estimate = useMemo(() => selected ? estimateMarketValue(Number(area), selected) : null, [selected, area]);

  return (
    <>
      <PageHeader title="Market rates" description="Use the supplied Karnataka baselines or maintain your own contractor-specific locality estimates." />
      <section className="mb-6 rounded-lg border border-border bg-card p-5 shadow-card">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><Calculator className="size-5" /></span>
          <div><h2 className="font-display font-semibold">Property estimate</h2><p className="mt-1 text-sm text-muted-foreground">Built-up area multiplied by the selected locality’s rate range.</p></div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(180px,0.7fr)]">
          <div className="space-y-2"><Label>Locality / property type</Label><Select value={rateId} onValueChange={setRateId}><SelectTrigger><SelectValue placeholder="Choose a market rate" /></SelectTrigger><SelectContent>{rates.map((rate) => <SelectItem key={rate.id} value={rate.id}>{rate.locality} · {labelFor(rate.property_type)}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label htmlFor="estimate-area">Built-up area (sq ft)</Label><Input id="estimate-area" type="number" min="0" step="1" value={area} onChange={(event) => setArea(event.target.value)} /></div>
        </div>
        {estimate && selected && <div className="mt-5 grid gap-3 sm:grid-cols-3"><MetricTile label="Indicative low" value={formatINR(estimate.min)} icon={Calculator} tone="info" /><MetricTile label="Indicative average" value={formatINR(estimate.average)} icon={Calculator} /><MetricTile label="Indicative high" value={formatINR(estimate.max)} icon={Calculator} tone="warning" /></div>}
        {selected && <p className="mt-4 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">{selected.source_note || "Indicative estimate only."} Final pricing remains your decision.</p>}
      </section>
      <ResourcePage resource={marketRatesResource} />
    </>
  );
}