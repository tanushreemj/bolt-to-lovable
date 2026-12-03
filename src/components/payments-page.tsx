import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, FileUp, Plus, ReceiptText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageHeader, StatusPill } from "@/components/page-kit";
import { formatDate, formatINR, labelFor } from "@/lib/format";
import { uploadUserFile } from "@/lib/storage";
import { useAuth } from "@/context/auth-context";
import { fetchAllPages } from "@/lib/paginated";

type ClientOption = { id: string; name: string; owner_id: string };
type ProjectOption = { id: string; name: string };
type AuctionOption = { id: string; property_id: string };
type TransactionRow = {
  id: string;
  owner_id: string;
  client_id: string;
  project_id: string | null;
  auction_id: string | null;
  type: string;
  amount: number;
  method: string;
  reference_no: string;
  txn_date: string;
  description: string;
  status: string;
  proof_path: string | null;
};

export function PaymentsPage() {
  const { user, profile } = useAuth();
  const contractor = profile?.role === "contractor";
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [auctions, setAuctions] = useState<AuctionOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [clientId, setClientId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [auctionId, setAuctionId] = useState("");
  const [type, setType] = useState("received");
  const [method, setMethod] = useState("upi");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [proof, setProof] = useState<File | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [transactionRows, clientRows, projectRows, auctionRows] = await Promise.all([
        fetchAllPages<TransactionRow>(async (start, end) => {
          const { data, error } = await supabase.from("transactions").select("*").order("txn_date", { ascending: false }).range(start, end);
          return { data: data as TransactionRow[] | null, error };
        }),
        fetchAllPages<ClientOption>(async (start, end) => {
          const { data, error } = await supabase.from("clients").select("id,name,owner_id").range(start, end);
          return { data: data as ClientOption[] | null, error };
        }),
        fetchAllPages<ProjectOption>(async (start, end) => {
          const { data, error } = await supabase.from("projects").select("id,name").range(start, end);
          return { data: data as ProjectOption[] | null, error };
        }),
        contractor ? fetchAllPages<AuctionOption>(async (start, end) => {
          const { data, error } = await supabase.from("auctions").select("id,property_id").in("sale_status", ["provisional", "awaiting_payment"]).range(start, end);
          return { data: data as AuctionOption[] | null, error };
        }) : Promise.resolve([] as AuctionOption[]),
      ]);
      setError(null);
      setTransactions(transactionRows);
      setClients(clientRows);
      setProjects(projectRows);
      setAuctions(auctionRows);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load the payment ledger.");
    } finally {
      setLoading(false);
    }
  }, [contractor]);

  useEffect(() => { void refresh(); }, [refresh]);

  const clientById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [clients]);
  const projectById = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);
  const linkedClient = clients.find((client) => client.owner_id !== user?.id);
  const unverifiedCount = transactions.filter((transaction) => transaction.status === "pending").length;

  function openForm() {
    setClientId(contractor ? clients[0]?.id ?? "" : linkedClient?.id ?? "");
    setProjectId("");
    setAuctionId("");
    setType("received");
    setMethod("upi");
    setAmount("");
    setReference("");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setProof(null);
    setError(null);
    setDialogOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !clientId) {
      setError("A linked client record is required before this payment can be saved.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const selectedClient = clients.find((client) => client.id === clientId);
      if (!selectedClient) throw new Error("Choose a linked client record.");
      const proofPath = proof ? await uploadUserFile("buildpilot-docs", user.id, proof) : null;
      const { error: insertError } = await supabase.from("transactions").insert({
        owner_id: contractor ? user.id : selectedClient.owner_id,
        client_id: selectedClient.id,
        project_id: projectId || null,
        auction_id: auctionId || null,
        type: contractor ? type : "received",
        amount: Number(amount),
        method,
        reference_no: reference.trim(),
        txn_date: date,
        description: description.trim(),
        status: "pending",
        proof_path: proofPath,
        created_by: user.id,
      });
      if (insertError) throw new Error(insertError.message);
      setDialogOpen(false);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save this payment.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(transaction: TransactionRow) {
    const { error: verifyError } = await supabase.from("transactions").update({ status: "verified" }).eq("id", transaction.id);
    if (verifyError) setError(verifyError.message);
    else await refresh();
  }

  async function openProof(path: string | null) {
    if (!path) return;
    const { data, error: signedError } = await supabase.storage.from("buildpilot-docs").createSignedUrl(path, 600);
    if (signedError) setError(signedError.message);
    else if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <PageHeader
        eyebrow="Manual payment records"
        title={contractor ? "Payments" : "My payments"}
        description={contractor ? "Record client receipts and outgoing payments. A receipt counts only after you verify it." : "Submit payment details and proof for your contractor to review."}
        actions={<Button onClick={openForm} disabled={!contractor && !linkedClient}><Plus /> {contractor ? "Record payment" : "Submit payment"}</Button>}
      />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      {contractor && unverifiedCount > 0 && <p className="mb-4 rounded-md border border-warning/25 bg-warning/10 px-3 py-2 text-sm text-foreground">{unverifiedCount} payment {unverifiedCount === 1 ? "record is" : "records are"} awaiting review.</p>}
      {!contractor && !linkedClient && (
        <div className="mb-5 rounded-md border border-warning/25 bg-warning/10 p-4 text-sm">
          <p className="font-semibold">Your client workspace is not linked yet.</p>
          <p className="mt-1 text-muted-foreground">Ask your contractor to link the client record using this account’s email before submitting a payment.</p>
        </div>
      )}
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
        {loading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading payment ledger…</div> : transactions.length === 0 ? (
          <EmptyState title="No payments recorded" description="Manual receipts, transfers, and payment proofs will appear in this ledger." icon={ReceiptText} action={<Button onClick={openForm} disabled={!contractor && !linkedClient}><Plus /> Add payment</Button>} />
        ) : (
          <Table className="min-w-[900px]">
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Client</TableHead><TableHead>Project</TableHead><TableHead>Type</TableHead><TableHead>Method</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{formatDate(transaction.txn_date)}</TableCell>
                  <TableCell>{clientById.get(transaction.client_id)?.name ?? "Linked client"}</TableCell>
                  <TableCell>{transaction.project_id ? projectById.get(transaction.project_id)?.name ?? "Project" : "—"}</TableCell>
                  <TableCell>{labelFor(transaction.type)}</TableCell>
                  <TableCell>{labelFor(transaction.method)}</TableCell>
                  <TableCell className="font-semibold tabular-nums">{formatINR(transaction.amount)}</TableCell>
                  <TableCell><StatusPill status={transaction.status} /></TableCell>
                  <TableCell><div className="flex justify-end gap-1">
                    {transaction.proof_path && <Button variant="ghost" size="sm" onClick={() => void openProof(transaction.proof_path)}><FileUp /> Proof</Button>}
                    {contractor && transaction.status === "pending" && <Button variant="outline" size="sm" onClick={() => void verify(transaction)}><Check /> Verify</Button>}
                  </div></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>{contractor ? "Record a payment" : "Submit payment proof"}</DialogTitle><DialogDescription>All records remain pending until the contractor verifies the details.</DialogDescription></DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            {contractor && <div className="space-y-2"><Label>Client</Label><Select value={clientId} onValueChange={setClientId}><SelectTrigger><SelectValue placeholder="Choose a client" /></SelectTrigger><SelectContent>{clients.map((client) => <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>)}</SelectContent></Select></div>}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label>Project (optional)</Label><Select value={projectId || "none"} onValueChange={(value) => setProjectId(value === "none" ? "" : value)}><SelectTrigger><SelectValue placeholder="Choose a project" /></SelectTrigger><SelectContent><SelectItem value="none">No project</SelectItem>{projects.map((project) => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}</SelectContent></Select></div>
              {contractor ? <div className="space-y-2"><Label>Payment type</Label><Select value={type} onValueChange={setType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["received", "sent", "refund", "adjustment"].map((value) => <SelectItem key={value} value={value}>{labelFor(value)}</SelectItem>)}</SelectContent></Select></div> : <div className="space-y-2"><Label>Type</Label><Input value="Received" disabled /></div>}
              <div className="space-y-2"><Label>Amount (₹)</Label><Input type="number" min="1" step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} /></div>
              <div className="space-y-2"><Label>Method</Label><Select value={method} onValueChange={setMethod}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["upi", "bank_transfer", "cash", "cheque", "other"].map((value) => <SelectItem key={value} value={value}>{labelFor(value)}</SelectItem>)}</SelectContent></Select></div>
              {contractor && <div className="space-y-2 sm:col-span-2"><Label>Auction sale (optional)</Label><Select value={auctionId || "none"} onValueChange={(value) => setAuctionId(value === "none" ? "" : value)}><SelectTrigger><SelectValue placeholder="Link to an auction sale" /></SelectTrigger><SelectContent><SelectItem value="none">Not linked to an auction</SelectItem>{auctions.map((auction) => <SelectItem key={auction.id} value={auction.id}>Auction {auction.id.slice(0, 8)}</SelectItem>)}</SelectContent></Select></div>}
              <div className="space-y-2"><Label>Date</Label><Input type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></div>
              <div className="space-y-2"><Label>Reference number</Label><Input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="UPI reference, cheque no., etc." /></div>
              <div className="space-y-2 sm:col-span-2"><Label>Description</Label><Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Payment details" /></div>
              <div className="space-y-2 sm:col-span-2"><Label>Proof (optional)</Label><Input type="file" accept="image/*,application/pdf" onChange={(event) => setProof(event.target.files?.[0] ?? null)} /></div>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={busy || (!contractor && !linkedClient)}>{busy ? "Saving…" : "Save as pending"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}