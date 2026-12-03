import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BedDouble, CalendarClock, MapPin, Square, Bath, Home } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, PageHeader, StatusPill } from "@/components/page-kit";
import { ResourcePage } from "@/components/resource-page";
import { propertyResource } from "@/lib/resource-definitions";
import { formatINR, labelFor } from "@/lib/format";
import { createFileUrl } from "@/lib/storage";
import { useAuth } from "@/context/auth-context";

type PropertyRow = {
  id: string; owner_id: string; title: string; property_type: string; bedrooms: number; bathrooms: number;
  builtup_sqft: number; plot_sqft: number; asking_price: number; status: string; description: string;
  address: string; locality: string; city: string; district: string; cover_image: string | null;
};

export function MarketplacePage() {
  const { user, profile } = useAuth();
  if (profile?.role === "contractor") return <ResourcePage resource={propertyResource} />;
  return <BuyerMarketplace userId={user?.id ?? ""} />;
}

function BuyerMarketplace({ userId }: { userId: string }) {
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PropertyRow | null>(null);
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("10:00");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase.from("properties").select("id,owner_id,title,property_type,bedrooms,bathrooms,builtup_sqft,plot_sqft,asking_price,status,description,address,locality,city,district,cover_image").in("status", ["available", "under_auction"]).order("created_at", { ascending: false });
    setError(queryError?.message ?? null);
    const rows = (data ?? []) as PropertyRow[];
    setProperties(rows);
    setLoading(false);
    let galleryRows: { property_id: string; storage_path: string; sort_order: number }[] = [];
    if (rows.length > 0) {
      const { data: galleryData } = await supabase.from("property_images").select("property_id,storage_path,sort_order").in("property_id", rows.map((row) => row.id)).order("sort_order");
      galleryRows = (galleryData ?? []) as typeof galleryRows;
    }
    const photoPaths = rows.flatMap((row) => {
      const path = row.cover_image ?? galleryRows.find((image) => image.property_id === row.id)?.storage_path;
      return path ? [{ id: row.id, path }] : [];
    });
    const urlEntries = await Promise.all(photoPaths.map(async ({ id, path }) => {
      try { return [id, await createFileUrl("buildpilot-properties", path)] as const; }
      catch { return [id, ""] as const; }
    }));
    setImages(Object.fromEntries(urlEntries.filter((entry) => entry[1])));
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function requestVisit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !userId) return;
    setSaving(true);
    setError(null);
    const { error: insertError } = await supabase.from("property_visits").insert({
      property_id: selected.id,
      buyer_id: userId,
      owner_id: selected.owner_id,
      visit_date: visitDate,
      visit_time: visitTime,
      message: message.trim(),
      status: "requested",
    });
    if (insertError) setError(insertError.message);
    else setSelected(null);
    setSaving(false);
  }

  return (
    <>
      <PageHeader eyebrow="Completed homes" title="Property marketplace" description="Browse available homes, compare details, and request a visit from the contractor." />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      {loading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading listings…</div> : properties.length === 0 ? (
        <div className="rounded-lg border border-border bg-card shadow-card"><EmptyState icon={Home} title="No properties are available yet" description="Published listings will appear here when a contractor makes a completed home available." /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => (
            <article key={property.id} className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
              {images[property.id] ? <img src={images[property.id]} alt={property.title} className="h-48 w-full object-cover" /> : <div className="grid h-40 place-items-center border-b border-border bg-muted text-muted-foreground"><Home className="size-8" /></div>}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="truncate font-display text-lg font-semibold">{property.title}</p><p className="mt-1 flex items-center gap-1 truncate text-sm text-muted-foreground"><MapPin className="size-3.5 shrink-0" />{[property.locality, property.city, property.district].filter(Boolean).join(", ") || property.address}</p></div>
                  <StatusPill status={property.status} />
                </div>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><BedDouble className="size-3.5" />{property.bedrooms} beds</span>
                  <span className="flex items-center gap-1"><Bath className="size-3.5" />{property.bathrooms} baths</span>
                  <span className="flex items-center gap-1"><Square className="size-3.5" />{property.builtup_sqft.toLocaleString("en-IN")} sq ft</span>
                </div>
                <p className="mt-4 font-display text-xl font-semibold text-primary">{formatINR(property.asking_price)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{labelFor(property.property_type)} · {property.plot_sqft ? `${property.plot_sqft.toLocaleString("en-IN")} sq ft plot` : ""}</p>
                {(property.address || property.city || property.locality) && <a className="mt-3 inline-block text-xs font-semibold text-primary hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([property.address, property.locality, property.city, property.district].filter(Boolean).join(", "))}`} target="_blank" rel="noreferrer">Open directions</a>}
                <Button className="mt-4 w-full" variant="outline" onClick={() => { setSelected(property); setVisitDate(""); setVisitTime("10:00"); setMessage(""); }}><CalendarClock /> Request a visit</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Request a property visit</DialogTitle><DialogDescription>{selected?.title}</DialogDescription></DialogHeader>
          <form onSubmit={requestVisit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Date</Label><Input type="date" min={new Date().toISOString().slice(0, 10)} required value={visitDate} onChange={(event) => setVisitDate(event.target.value)} /></div>
              <div className="space-y-2"><Label>Time</Label><Input type="time" required value={visitTime} onChange={(event) => setVisitTime(event.target.value)} /></div>
            </div>
            <div className="space-y-2"><Label>Message</Label><Textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Add a note for the contractor" /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setSelected(null)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Sending…" : "Send request"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}