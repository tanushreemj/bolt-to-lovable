import { useCallback, useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, StatusPill } from "@/components/page-kit";
import { formatDate, labelFor } from "@/lib/format";

type NotificationRow = { id: string; title: string; body: string; kind: string; link: string; read_at: string | null; created_at: string };

export function NotificationsPage() {
  const [rows, setRows] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
    setError(queryError?.message ?? null);
    setRows((data ?? []) as NotificationRow[]);
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function markRead(row: NotificationRow) {
    const { error: updateError } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", row.id);
    if (updateError) setError(updateError.message);
    else await refresh();
  }

  return (
    <>
      <PageHeader title="Notifications" description="Updates for project activity, payments, visits, and property sales." />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
        {loading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading notifications…</div> : rows.length === 0 ? <EmptyState icon={Bell} title="You are all caught up" description="New updates will appear here." /> : (
          <div className="divide-y divide-border">
            {rows.map((row) => (
              <article key={row.id} className={`flex gap-4 px-5 py-4 ${row.read_at ? "" : "bg-primary/[0.035]"}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"><Bell className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{row.title}</h2><StatusPill status={row.kind} /></div>
                  <p className="mt-1 text-sm text-muted-foreground">{row.body}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatDate(row.created_at)}</p>
                </div>
                <div className="flex shrink-0 items-start gap-1">
                  {row.link && <Button asChild size="sm" variant="outline"><Link to={row.link as never}>Open</Link></Button>}
                  {!row.read_at && <Button variant="ghost" size="icon" aria-label="Mark as read" onClick={() => void markRead(row)}><Check /></Button>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}