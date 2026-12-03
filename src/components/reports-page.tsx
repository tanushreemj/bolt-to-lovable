import { useEffect, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, MetricTile, PageHeader, StatusPill } from "@/components/page-kit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatINR, labelFor } from "@/lib/format";
import { sumVerified } from "@/lib/buildpilot-domain";
import { ArrowDownLeft, ArrowUpRight, IndianRupee } from "lucide-react";
import { fetchAllPages } from "@/lib/paginated";

type TransactionRow = { id: string; amount: number; type: string; method: string; txn_date: string; description: string; status: string; reference_no: string };

function quoteCsv(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export function ReportsPage() {
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    let active = true;
    void fetchAllPages<TransactionRow>(async (start, end) => {
      const { data, error: queryError } = await supabase.from("transactions").select("id,amount,type,method,txn_date,description,status,reference_no").order("txn_date", { ascending: false }).range(start, end);
      return { data: data as TransactionRow[] | null, error: queryError };
    }).then((rows) => { if (active) setTransactions(rows); }).catch((caught: unknown) => {
      if (active) setError(caught instanceof Error ? caught.message : "Could not load the payment report.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => transactions.filter((transaction) =>
    (!fromDate || transaction.txn_date >= fromDate) && (!toDate || transaction.txn_date <= toDate),
  ), [transactions, fromDate, toDate]);
  const verified = sumVerified(filtered);

  function exportCsv() {
    const header = ["Date", "Description", "Type", "Method", "Amount (INR)", "Status", "Reference"];
    const rows = filtered.map((transaction) => [transaction.txn_date, transaction.description, transaction.type, transaction.method, transaction.amount, transaction.status, transaction.reference_no]);
    const csv = [header, ...rows].map((row) => row.map(quoteCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "buildpilot-payment-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        eyebrow="Ledger analytics"
        title="Financial reports"
        description="Review payment movement and export a date-filtered ledger. Only verified receipts count toward collected totals."
        actions={<><Button variant="outline" onClick={() => window.print()}><Printer /> Print / save PDF</Button><Button onClick={exportCsv} disabled={filtered.length === 0}><Download /> Export CSV</Button></>}
      />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="mb-5 flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4 shadow-card">
        <div className="space-y-2"><Label htmlFor="report-from">From</Label><Input id="report-from" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="report-to">To</Label><Input id="report-to" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></div>
        <Button variant="ghost" onClick={() => { setFromDate(""); setToDate(""); }}>Clear dates</Button>
        <p className="ml-auto pb-2 text-xs text-muted-foreground">{filtered.length} ledger records</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Verified received" value={formatINR(verified.received)} icon={ArrowDownLeft} tone="success" />
        <MetricTile label="Verified sent" value={formatINR(verified.sent)} icon={ArrowUpRight} tone="warning" />
        <MetricTile label="Verified refunds" value={formatINR(verified.refunds)} icon={IndianRupee} tone="info" />
        <MetricTile label="Net movement" value={formatINR(verified.received - verified.sent - verified.refunds)} icon={IndianRupee} />
      </div>
      <section className="mt-6 overflow-hidden rounded-lg border border-border bg-card shadow-card">
        <div className="border-b border-border px-5 py-4"><h2 className="font-display font-semibold">Payment ledger</h2></div>
        {loading ? <div className="grid min-h-40 place-items-center text-sm text-muted-foreground">Loading ledger…</div> : filtered.length === 0 ? <EmptyState title="No payments in this range" description="Try a wider date range or record a payment." /> : (
          <Table className="min-w-[760px]">
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Description</TableHead><TableHead>Type</TableHead><TableHead>Method</TableHead><TableHead>Reference</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>{filtered.map((transaction) => <TableRow key={transaction.id}><TableCell>{formatDate(transaction.txn_date)}</TableCell><TableCell>{transaction.description || "—"}</TableCell><TableCell>{labelFor(transaction.type)}</TableCell><TableCell>{labelFor(transaction.method)}</TableCell><TableCell>{transaction.reference_no || "—"}</TableCell><TableCell className="font-semibold tabular-nums">{formatINR(transaction.amount)}</TableCell><TableCell><StatusPill status={transaction.status} /></TableCell></TableRow>)}</TableBody>
          </Table>
        )}
      </section>
    </>
  );
}