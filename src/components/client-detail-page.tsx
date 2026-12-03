import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Download, Link2, Printer, UserRound } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { EmptyState, MetricTile, PageHeader, StatusPill } from "@/components/page-kit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatINR } from "@/lib/format";
import { sumVerified } from "@/lib/buildpilot-domain";

type ClientRow = { id: string; name: string; phone: string; email: string; address: string; notes: string; user_id: string | null };
type ProjectRow = { id: string; name: string; status: string; progress: number; agreement_amount: number };
type PaymentRow = { id: string; amount: number; type: string; status: string; txn_date: string; description: string };

export function ClientDetailPage({ clientId }: { clientId: string }) {
  const [client, setClient] = useState<ClientRow | null>(null);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [clientResult, projectResult, paymentResult] = await Promise.all([
      supabase.from("clients").select("*").eq("id", clientId).maybeSingle(),
      supabase.from("projects").select("id,name,status,progress,agreement_amount").eq("client_id", clientId),
      supabase.from("transactions").select("id,amount,type,status,txn_date,description").eq("client_id", clientId).order("txn_date", { ascending: false }),
    ]);
    setClient(clientResult.data as ClientRow | null);
    setProjects((projectResult.data ?? []) as ProjectRow[]);
    setPayments((paymentResult.data ?? []) as PaymentRow[]);
    setError(clientResult.error?.message ?? projectResult.error?.message ?? paymentResult.error?.message ?? null);
    setLoading(false);
  }, [clientId]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function linkAccount() {
    setLinking(true);
    setError(null);
    const { error: linkError } = await supabase.rpc("link_client_account", { p_client_id: clientId });
    if (linkError) setError(linkError.message);
    else await refresh();
    setLinking(false);
  }

  function exportStatement() {
    const header = ["Date", "Description", "Type", "Amount (INR)", "Status"];
    const body = payments.map((payment) => [payment.txn_date, payment.description, payment.type, payment.amount, payment.status]);
    const csv = [header, ...body].map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `buildpilot-client-${client?.id ?? "statement"}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <div className="grid min-h-64 place-items-center text-sm text-muted-foreground">Loading client…</div>;
  if (!client) return <EmptyState title="Client not found" description="This client record may have been removed." action={<Button asChild variant="outline"><Link to="/clients"><ArrowLeft /> Clients</Link></Button>} />;

  return (
    <>
      <PageHeader eyebrow="Client record" title={client.name} description={client.address || client.email} actions={<><Button variant="outline" onClick={() => window.print()}><Printer /> Print statement</Button><Button variant="outline" onClick={exportStatement}><Download /> Export CSV</Button><Button asChild variant="outline"><Link to="/clients"><ArrowLeft /> All clients</Link></Button></>} />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricTile label="Linked projects" value={String(projects.length)} icon={UserRound} />
        <MetricTile label="Ledger entries" value={String(payments.length)} icon={Link2} tone="info" />
        <MetricTile label="Account access" value={client.user_id ? "Linked" : "Not linked"} detail={client.user_id ? "Shared project access is active" : "Uses the same confirmed email to link"} icon={UserRound} tone={client.user_id ? "success" : "warning"} />
        <MetricTile label="Verified received" value={formatINR(sumVerified(payments).received)} icon={Download} tone="success" />
      </div>
      {!client.user_id && <div className="mt-5 flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">Link this client’s account</p><p className="mt-1 text-sm text-muted-foreground">The client must register and confirm the same email shown on this record.</p></div><Button onClick={() => void linkAccount()} disabled={linking || !client.email}>{linking ? "Linking…" : "Link confirmed account"}</Button></div>}
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
          <div className="border-b border-border px-5 py-4"><h2 className="font-display font-semibold">Projects</h2></div>
          {projects.length === 0 ? <EmptyState title="No projects linked" description="Projects assigned to this client will appear here." /> : <div className="divide-y divide-border">{projects.map((project) => <a href={`/projects/${project.id}`} key={project.id} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-muted/50"><div className="min-w-0"><p className="truncate font-semibold">{project.name}</p><p className="mt-1 text-xs text-muted-foreground">{project.progress}% complete · {formatINR(project.agreement_amount)}</p></div><StatusPill status={project.status} /></a>)}</div>}
        </section>
        <section className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
          <div className="border-b border-border px-5 py-4"><h2 className="font-display font-semibold">Payment ledger</h2></div>
          {payments.length === 0 ? <EmptyState title="No payments yet" description="Receipts and transfers for this client will appear here." /> : <Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Description</TableHead><TableHead>Status</TableHead><TableHead>Amount</TableHead></TableRow></TableHeader><TableBody>{payments.slice(0, 8).map((payment) => <TableRow key={payment.id}><TableCell>{formatDate(payment.txn_date)}</TableCell><TableCell>{payment.description || payment.type}</TableCell><TableCell><StatusPill status={payment.status} /></TableCell><TableCell className="font-semibold tabular-nums">{formatINR(payment.amount)}</TableCell></TableRow>)}</TableBody></Table>}
        </section>
      </div>
    </>
  );
}