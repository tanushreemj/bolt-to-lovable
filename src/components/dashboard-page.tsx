import { useEffect, useState } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, Building2, Clock3, IndianRupee, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@tanstack/react-router";
import { Progress } from "@/components/ui/progress";
import { EmptyState, MetricTile, PageHeader, SectionHeading, StatusPill } from "@/components/page-kit";
import { formatCompactINR, formatDate, formatINR, labelFor } from "@/lib/format";
import { sumVerified } from "@/lib/buildpilot-domain";
import { useAuth } from "@/context/auth-context";
import { fetchAllPages } from "@/lib/paginated";

type ProjectRow = { id: string; name: string; status: string; progress: number; agreement_amount: number; expected_end_date: string | null };
type TransactionRow = { id: string; amount: number; type: string; status: string; txn_date: string; description: string; client_id: string };

export function DashboardPage() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [clientCount, setClientCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [projectRows, transactionRows, clientsResult] = await Promise.all([
          fetchAllPages<ProjectRow>(async (start, end) => {
            const { data, error } = await supabase.from("projects").select("id,name,status,progress,agreement_amount,expected_end_date").order("created_at", { ascending: false }).range(start, end);
            return { data: data as ProjectRow[] | null, error };
          }),
          fetchAllPages<TransactionRow>(async (start, end) => {
            const { data, error } = await supabase.from("transactions").select("id,amount,type,status,txn_date,description,client_id").order("txn_date", { ascending: false }).range(start, end);
            return { data: data as TransactionRow[] | null, error };
          }),
          supabase.from("clients").select("id", { count: "exact", head: true }),
        ]);
        if (!active) return;
        setError(clientsResult.error?.message ?? null);
        setProjects(projectRows);
        setTransactions(transactionRows);
        setClientCount(clientsResult.count ?? 0);
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Could not refresh dashboard totals.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  const totals = sumVerified(transactions);
  const agreement = projects.reduce((sum, project) => sum + Number(project.agreement_amount || 0), 0);
  const received = totals.received - totals.refunds;
  const balance = Math.max(0, agreement - received);
  const activeProjects = projects.filter((project) => project.status === "in_progress").length;
  const recent = transactions.slice(0, 6);
  const contractor = profile?.role === "contractor";

  return (
    <>
      <PageHeader
        eyebrow={formatDate(new Date())}
        title={contractor ? `Good to see you, ${profile.full_name.trim().split(" ")[0] || "there"}` : "Your project overview"}
        description={contractor ? "A clear view of your current work, client commitments, and verified cash flow." : "Follow project progress and the payments confirmed by your contractor."}
      />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">Could not refresh all dashboard data: {error}</p>}
      {loading ? (
        <div className="grid min-h-64 place-items-center text-sm text-muted-foreground">Loading your workspace…</div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricTile label={contractor ? "Projects" : "My projects"} value={String(projects.length)} detail={contractor ? `${activeProjects} in progress` : "Shared by your contractor"} icon={Building2} />
            <MetricTile label={contractor ? "Clients" : "Agreement value"} value={contractor ? String(clientCount) : formatCompactINR(agreement)} detail={contractor ? "Linked workspaces" : "Across linked projects"} icon={Users} tone="info" />
            <MetricTile label="Verified received" value={formatCompactINR(received)} detail="Only confirmed payments" icon={ArrowDownLeft} tone="success" />
            <MetricTile label={contractor ? "Balance due" : "Remaining balance"} value={formatCompactINR(balance)} detail="Based on verified receipts" icon={Clock3} tone="warning" />
          </div>

          <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
            <section className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <SectionHeading title={contractor ? "Project pulse" : "My projects"} action={contractor ? <Link to="/projects" className="text-sm font-semibold text-primary hover:underline">All projects</Link> : undefined} />
              </div>
              {projects.length === 0 ? (
                <EmptyState title="No linked projects yet" description={contractor ? "Create your first project to start tracking its schedule, agreement, and progress." : "Your contractor will share a project with your account when it is ready."} action={contractor ? <Link to="/projects" className="text-sm font-semibold text-primary hover:underline">Open projects</Link> : undefined} />
              ) : (
                <div className="divide-y divide-border">
                  {projects.slice(0, 6).map((project) => (
                    <a key={project.id} href={`/projects/${project.id}`} className="block px-5 py-4 transition-colors hover:bg-muted/50">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{project.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">Target {formatDate(project.expected_end_date)}</p>
                        </div>
                        <StatusPill status={project.status} />
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <Progress value={project.progress} className="h-1.5 flex-1" />
                        <span className="w-10 text-right text-xs font-semibold tabular-nums">{project.progress}%</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </section>

            <section className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
              <div className="px-5 py-4"><SectionHeading title="Recent payments" action={<Link to={contractor ? "/payments" : "/my-payments"} className="text-sm font-semibold text-primary hover:underline">View ledger</Link>} /></div>
              {recent.length === 0 ? (
                <EmptyState title="No payments recorded" description="Payment activity will appear here as receipts and transfers are entered." icon={IndianRupee} />
              ) : (
                <div className="divide-y divide-border">
                  {recent.map((transaction) => {
                    const incoming = transaction.type === "received";
                    return (
                      <div key={transaction.id} className="flex items-center gap-3 px-5 py-3.5">
                        <span className={`grid size-9 shrink-0 place-items-center rounded-md ${incoming ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                          {incoming ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{transaction.description || labelFor(transaction.type)}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(transaction.txn_date)}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-sm font-semibold tabular-nums ${incoming ? "text-success" : "text-warning"}`}>{incoming ? "+" : "−"}{formatINR(transaction.amount)}</p>
                          <StatusPill status={transaction.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {contractor && (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <a href="/workforce" className="group flex items-center gap-4 rounded-lg border border-border bg-card p-5 shadow-card transition-colors hover:border-primary/40">
                <span className="grid size-11 place-items-center rounded-md bg-accent text-accent-foreground"><Activity className="size-5" /></span>
                <div className="min-w-0 flex-1"><p className="font-semibold">Operations</p><p className="mt-1 text-sm text-muted-foreground">Workforce, materials and project expenses</p></div>
                <span className="text-primary transition-transform group-hover:translate-x-1">→</span>
              </a>
              <a href="/marketplace" className="group flex items-center gap-4 rounded-lg border border-border bg-card p-5 shadow-card transition-colors hover:border-primary/40">
                <span className="grid size-11 place-items-center rounded-md bg-info/10 text-info"><Building2 className="size-5" /></span>
                <div className="min-w-0 flex-1"><p className="font-semibold">Property sales</p><p className="mt-1 text-sm text-muted-foreground">Listings, visits and auctions</p></div>
                <span className="text-primary transition-transform group-hover:translate-x-1">→</span>
              </a>
            </div>
          )}
        </>
      )}
    </>
  );
}