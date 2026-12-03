import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Gavel, Plus, Timer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, PageHeader, StatusPill } from "@/components/page-kit";
import { formatDate, formatINR } from "@/lib/format";
import { nextMinimumBid } from "@/lib/buildpilot-domain";
import { useAuth } from "@/context/auth-context";

type AuctionRow = { id: string; owner_id: string; property_id: string; starting_bid: number; min_increment: number; reserve_price: number; starts_at: string; ends_at: string; description: string; terms: string; status: string; winner_bidder_id: string | null; winning_bid: number | null; paid_until: string | null; sale_status: string };
type PropertyOption = { id: string; owner_id: string; title: string; city: string; status: string };

function localDateTime(offsetHours: number) {
  const date = new Date(Date.now() + offsetHours * 60 * 60 * 1000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export function AuctionsPage({ mineOnly = false }: { mineOnly?: boolean }) {
  const { user, profile } = useAuth();
  const contractor = profile?.role === "contractor";
  const [auctions, setAuctions] = useState<AuctionRow[]>([]);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [highest, setHighest] = useState<Record<string, number | null>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deadlineAuction, setDeadlineAuction] = useState<AuctionRow | null>(null);
  const [propertyId, setPropertyId] = useState("");
  const [startingBid, setStartingBid] = useState("");
  const [increment, setIncrement] = useState("");
  const [reserve, setReserve] = useState("");
  const [startsAt, setStartsAt] = useState(localDateTime(1));
  const [endsAt, setEndsAt] = useState(localDateTime(49));
  const [terms, setTerms] = useState("");
  const [deadline, setDeadline] = useState(localDateTime(168));
  const [bidValues, setBidValues] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    let mineIds: string[] | null = null;
    if (mineOnly) {
      const { data: ownBids } = await supabase.from("auction_bids").select("auction_id");
      mineIds = [...new Set((ownBids ?? []).map((bid) => bid.auction_id))];
    }
    const [auctionResult, propertyResult] = await Promise.all([
      supabase.from("auctions").select("*").order("ends_at", { ascending: true }),
      supabase.from("properties").select("id,owner_id,title,city,status"),
    ]);
    let rows = (auctionResult.data ?? []) as AuctionRow[];
    if (contractor) rows = rows.filter((auction) => auction.owner_id === user?.id);
    if (mineOnly && mineIds) rows = rows.filter((auction) => mineIds?.includes(auction.id));
    const expired = rows.filter((auction) => ["active", "upcoming"].includes(auction.status) && new Date(auction.ends_at).getTime() <= Date.now());
    if (expired.length > 0) {
      await Promise.all(expired.map((auction) => supabase.rpc("close_expired_auction", { p_auction_id: auction.id })));
      const { data: refreshedAuctions } = await supabase.from("auctions").select("*").order("ends_at", { ascending: true });
      rows = (refreshedAuctions ?? []) as AuctionRow[];
      if (contractor) rows = rows.filter((auction) => auction.owner_id === user?.id);
      if (mineOnly && mineIds) rows = rows.filter((auction) => mineIds?.includes(auction.id));
    }
    setAuctions(rows);
    setProperties((propertyResult.data ?? []) as PropertyOption[]);
    setError(auctionResult.error?.message ?? propertyResult.error?.message ?? null);
    const bids = await Promise.all(rows.map(async (auction) => {
      const { data } = await supabase.rpc("get_auction_highest_bid", { p_auction_id: auction.id });
      return [auction.id, typeof data === "number" ? data : null] as const;
    }));
    setHighest(Object.fromEntries(bids));
    setLoading(false);
  }, [contractor, mineOnly, user?.id]);

  useEffect(() => { void refresh(); }, [refresh]);

  const propertyById = useMemo(() => new Map(properties.map((property) => [property.id, property])), [properties]);
  const availableProperties = properties.filter((property) => property.owner_id === user?.id && ["available", "draft"].includes(property.status));

  async function createAuction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !propertyId) return;
    setBusy(true);
    setError(null);
    const startDate = new Date(startsAt);
    const endDate = new Date(endsAt);
    const { data, error: createError } = await supabase.from("auctions").insert({
      owner_id: user.id,
      property_id: propertyId,
      starting_bid: Number(startingBid),
      min_increment: Number(increment),
      reserve_price: Number(reserve || 0),
      starts_at: startDate.toISOString(),
      ends_at: endDate.toISOString(),
      terms: terms.trim(),
      status: startDate <= new Date() ? "active" : "upcoming",
    }).select("id").single();
    if (createError) setError(createError.message);
    else {
      const { error: propertyError } = await supabase.from("properties").update({ status: "under_auction" }).eq("id", propertyId);
      if (propertyError) setError(propertyError.message);
      else setFormOpen(false);
      await refresh();
    }
    setBusy(false);
    void data;
  }

  async function placeBid(auction: AuctionRow) {
    const amount = Number(bidValues[auction.id] ?? "");
    const minimum = nextMinimumBid(auction.starting_bid, highest[auction.id] ?? null, auction.min_increment);
    if (!Number.isFinite(amount) || amount < minimum) {
      setError(`Your bid must be at least ${formatINR(minimum)}.`);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: bidError } = await supabase.rpc("place_auction_bid", { p_auction_id: auction.id, p_amount: amount });
    if (bidError) setError(bidError.message);
    else {
      setBidValues((current) => ({ ...current, [auction.id]: "" }));
      await refresh();
    }
    setBusy(false);
  }

  async function closeAuction(auction: AuctionRow) {
    setBusy(true);
    const { error: closeError } = await supabase.rpc("close_expired_auction", { p_auction_id: auction.id });
    if (closeError) setError(closeError.message);
    else await refresh();
    setBusy(false);
  }

  async function setPaymentDeadline(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deadlineAuction) return;
    setBusy(true);
    const { error: deadlineError } = await supabase.rpc("set_auction_payment_deadline", { p_auction_id: deadlineAuction.id, p_paid_until: new Date(deadline).toISOString() });
    if (deadlineError) setError(deadlineError.message);
    else { setDeadlineAuction(null); await refresh(); }
    setBusy(false);
  }

  async function advanceBidder(auction: AuctionRow) {
    setBusy(true);
    const { error: advanceError } = await supabase.rpc("advance_auction_to_next_bidder", { p_auction_id: auction.id });
    if (advanceError) setError(advanceError.message);
    else await refresh();
    setBusy(false);
  }

  async function confirmSale(auction: AuctionRow) {
    setBusy(true);
    const { error: confirmError } = await supabase.rpc("confirm_auction_sale", { p_auction_id: auction.id });
    if (confirmError) setError(confirmError.message);
    else await refresh();
    setBusy(false);
  }

  async function cancelAuction(auction: AuctionRow) {
    const reason = window.prompt("Why is this auction being cancelled?");
    if (!reason?.trim()) return;
    const { error: cancelError } = await supabase.from("auctions").update({ status: "cancelled", cancel_reason: reason.trim() }).eq("id", auction.id);
    if (cancelError) setError(cancelError.message);
    else {
      await supabase.from("properties").update({ status: "available" }).eq("id", auction.property_id);
      await refresh();
    }
  }

  async function pauseAuction(auction: AuctionRow) {
    const reason = window.prompt("Why is this auction being paused?");
    if (!reason?.trim()) return;
    const { error: pauseError } = await supabase.from("auctions").update({ status: "paused", cancel_reason: reason.trim() }).eq("id", auction.id);
    if (pauseError) setError(pauseError.message);
    else await refresh();
  }

  async function resumeAuction(auction: AuctionRow) {
    const status = new Date(auction.starts_at).getTime() > Date.now() ? "upcoming" : "active";
    const { error: resumeError } = await supabase.from("auctions").update({ status }).eq("id", auction.id);
    if (resumeError) setError(resumeError.message);
    else await refresh();
  }

  return (
    <>
      <PageHeader eyebrow={mineOnly ? "Buyer workspace" : "Property sales"} title={mineOnly ? "My bids" : "Auction management"} description={mineOnly ? "Track your bids and current auction outcomes." : "Create timed auctions, review bids, and complete a sale only after verified manual payment."} actions={contractor && !mineOnly ? <Button onClick={() => { setPropertyId(availableProperties[0]?.id ?? ""); setFormOpen(true); }} disabled={availableProperties.length === 0}><Plus /> Create auction</Button> : undefined} />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      {loading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading auctions…</div> : auctions.length === 0 ? (
        <div className="rounded-lg border border-border bg-card shadow-card"><EmptyState icon={Gavel} title={mineOnly ? "No bids yet" : "No auctions yet"} description={mineOnly ? "Your bids will appear here after you join an active auction." : availableProperties.length ? "Create an auction for one of your available property listings." : "Make a property listing available before creating an auction."} action={contractor && !mineOnly && availableProperties.length > 0 ? <Button onClick={() => setFormOpen(true)}><Plus /> Create auction</Button> : undefined} /></div>
      ) : (
        <div className="space-y-4">
          {auctions.map((auction) => {
            const property = propertyById.get(auction.property_id);
            const highBid = highest[auction.id] ?? null;
            const minimum = nextMinimumBid(auction.starting_bid, highBid, auction.min_increment);
            const isExpired = new Date(auction.ends_at).getTime() <= Date.now();
            const isScheduledLive = auction.status === "upcoming" && new Date(auction.starts_at).getTime() <= Date.now() && !isExpired;
            const shownStatus = isScheduledLive ? "active" : auction.status;
            return (
              <article key={auction.id} className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start">
                  <div className="grid size-12 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground"><Gavel className="size-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-lg font-semibold">{property?.title ?? "Property auction"}</h2><StatusPill status={shownStatus} /><StatusPill status={auction.sale_status} /></div>
                    <p className="mt-1 text-sm text-muted-foreground">{property?.city || "Karnataka"} · Starts {formatDate(auction.starts_at)} · Ends {formatDate(auction.ends_at)}</p>
                    {auction.description && <p className="mt-3 text-sm text-muted-foreground">{auction.description}</p>}
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div><p className="section-label">Current highest</p><p className="mt-1 font-display text-lg font-semibold">{highBid === null ? "No bids" : formatINR(highBid)}</p></div>
                      <div><p className="section-label">Minimum next bid</p><p className="mt-1 font-display text-lg font-semibold">{formatINR(minimum)}</p></div>
                      <div><p className="section-label">Reserve price</p><p className="mt-1 font-display text-lg font-semibold">{formatINR(auction.reserve_price)}</p></div>
                    </div>
                    {auction.paid_until && <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Timer className="size-4" /> Winner payment deadline: {new Date(auction.paid_until).toLocaleString("en-IN")}</p>}
                  </div>
                  {!contractor && ["active", "upcoming"].includes(shownStatus) && !isExpired && (
                    <div className="flex w-full gap-2 lg:w-[280px] lg:flex-col">
                      <Input type="number" min={minimum} step="any" aria-label="Your bid in rupees" placeholder={`At least ${formatINR(minimum)}`} value={bidValues[auction.id] ?? ""} onChange={(event) => setBidValues((current) => ({ ...current, [auction.id]: event.target.value }))} />
                      <Button onClick={() => void placeBid(auction)} disabled={busy}>Place bid</Button>
                    </div>
                  )}
                  {contractor && auction.owner_id === user?.id && (
                    <div className="flex flex-wrap gap-2 lg:max-w-[230px] lg:justify-end">
                      {isExpired && ["active", "upcoming"].includes(auction.status) && <Button variant="outline" onClick={() => void closeAuction(auction)} disabled={busy}>Close auction</Button>}
                      {auction.sale_status === "provisional" && <Button onClick={() => { setDeadlineAuction(auction); setDeadline(localDateTime(168)); }}>Set payment deadline</Button>}
                      {auction.sale_status === "awaiting_payment" && <Button onClick={() => void confirmSale(auction)} disabled={busy}>Confirm verified sale</Button>}
                      {auction.sale_status === "awaiting_payment" && auction.paid_until && new Date(auction.paid_until).getTime() <= Date.now() && <Button variant="outline" onClick={() => void advanceBidder(auction)} disabled={busy}>Next eligible bidder</Button>}
                      {auction.status === "paused" && <Button variant="outline" onClick={() => void resumeAuction(auction)}>Resume auction</Button>}
                      {["upcoming", "active"].includes(auction.status) && <Button size="sm" variant="outline" onClick={() => void pauseAuction(auction)}>Pause auction</Button>}
                      {["upcoming", "active"].includes(auction.status) && <Button size="sm" variant="ghost" onClick={() => void cancelAuction(auction)}>Cancel auction</Button>}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Create a property auction</DialogTitle><DialogDescription>Bids will be validated and recorded by the database.</DialogDescription></DialogHeader><form onSubmit={createAuction} className="space-y-4">
        <div className="space-y-2"><Label>Property</Label><Select value={propertyId} onValueChange={setPropertyId}><SelectTrigger><SelectValue placeholder="Choose a listing" /></SelectTrigger><SelectContent>{availableProperties.map((property) => <SelectItem key={property.id} value={property.id}>{property.title}</SelectItem>)}</SelectContent></Select></div>
        <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label>Starting bid (₹)</Label><Input type="number" min="1" required value={startingBid} onChange={(event) => setStartingBid(event.target.value)} /></div><div className="space-y-2"><Label>Minimum increment (₹)</Label><Input type="number" min="1" required value={increment} onChange={(event) => setIncrement(event.target.value)} /></div><div className="space-y-2"><Label>Reserve (₹)</Label><Input type="number" min="0" value={reserve} onChange={(event) => setReserve(event.target.value)} /></div><div className="space-y-2"><Label>Starts</Label><Input type="datetime-local" required value={startsAt} onChange={(event) => setStartsAt(event.target.value)} /></div><div className="space-y-2"><Label>Ends</Label><Input type="datetime-local" required value={endsAt} onChange={(event) => setEndsAt(event.target.value)} /></div></div>
        <div className="space-y-2"><Label>Auction terms</Label><Textarea value={terms} onChange={(event) => setTerms(event.target.value)} placeholder="Payment and property terms" /></div>
        <DialogFooter><Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button><Button type="submit" disabled={busy || !propertyId}>{busy ? "Creating…" : "Create auction"}</Button></DialogFooter>
      </form></DialogContent></Dialog>
      <Dialog open={Boolean(deadlineAuction)} onOpenChange={(open) => { if (!open) setDeadlineAuction(null); }}><DialogContent><DialogHeader><DialogTitle>Set winner payment deadline</DialogTitle><DialogDescription>After this time, you can move to the next eligible bidder.</DialogDescription></DialogHeader><form onSubmit={setPaymentDeadline} className="space-y-4"><div className="space-y-2"><Label>Deadline</Label><Input type="datetime-local" required value={deadline} onChange={(event) => setDeadline(event.target.value)} /></div><DialogFooter><Button type="button" variant="outline" onClick={() => setDeadlineAuction(null)}>Cancel</Button><Button type="submit" disabled={busy}>Save deadline</Button></DialogFooter></form></DialogContent></Dialog>
    </>
  );
}