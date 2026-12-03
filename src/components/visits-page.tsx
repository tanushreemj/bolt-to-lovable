import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, PageHeader, StatusPill } from "@/components/page-kit";
import { formatDate, labelFor } from "@/lib/format";
import { useAuth } from "@/context/auth-context";

type VisitRow = { id: string; property_id: string; buyer_id: string; owner_id: string; visit_date: string; visit_time: string; message: string; contractor_note: string; status: string };
type PropertyOption = { id: string; title: string; city: string };

export function VisitsPage() {
  const { profile } = useAuth();
  const contractor = profile?.role === "contractor";
  const [visits, setVisits] = useState<VisitRow[]>([]);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [visitResult, propertyResult] = await Promise.all([
      supabase.from("property_visits").select("*").order("visit_date", { ascending: true }),
      supabase.from("properties").select("id,title,city"),
    ]);
    setError(visitResult.error?.message ?? propertyResult.error?.message ?? null);
    setVisits((visitResult.data ?? []) as VisitRow[]);
    setProperties((propertyResult.data ?? []) as PropertyOption[]);
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const propertyById = useMemo(() => new Map(properties.map((property) => [property.id, property])), [properties]);

  async function setStatus(id: string, status: string) {
    const { error: updateError } = await supabase.from("property_visits").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message);
    else await refresh();
  }

  async function cancelVisit(id: string) {
    const { error: cancelError } = await supabase.rpc("cancel_property_visit", { p_visit_id: id });
    if (cancelError) setError(cancelError.message);
    else await refresh();
  }

  return (
    <>
      <PageHeader eyebrow="Appointments" title={contractor ? "Property visits" : "Visit requests"} description={contractor ? "Review buyer requests and update the visit status." : "Track the visit requests you have sent to property owners."} />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
        {loading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading visits…</div> : visits.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No visit requests yet" description={contractor ? "Requests from buyers will appear here." : "Request a visit from a property listing to see it here."} />
        ) : (
          <div className="divide-y divide-border">
            {visits.map((visit) => {
              const property = propertyById.get(visit.property_id);
              return (
                <article key={visit.id} className="flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center">
                  <div className="grid size-10 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><CalendarClock className="size-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{property?.title ?? "Property visit"}</h2><StatusPill status={visit.status} /></div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{property?.city || "Location pending"} · {formatDate(visit.visit_date)} at {visit.visit_time}</p>
                    {visit.message && <p className="mt-2 text-sm">{visit.message}</p>}
                    {visit.contractor_note && <p className="mt-1 text-sm text-muted-foreground">Contractor note: {visit.contractor_note}</p>}
                  </div>
                  {contractor && ["requested", "accepted", "rescheduled"].includes(visit.status) && (
                    <Select value={visit.status} onValueChange={(status) => void setStatus(visit.id, status)}>
                      <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
                      <SelectContent>{["requested", "accepted", "rejected", "rescheduled", "completed"].map((status) => <SelectItem key={status} value={status}>{labelFor(status)}</SelectItem>)}</SelectContent>
                    </Select>
                  )}
                  {!contractor && ["requested", "accepted"].includes(visit.status) && <Button variant="outline" onClick={() => void cancelVisit(visit.id)}>Cancel request</Button>}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}