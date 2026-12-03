import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { EmptyState, MetricTile, PageHeader, StatusPill } from "@/components/page-kit";
import { formatDate, formatINR, labelFor } from "@/lib/format";

type ProjectRow = { id: string; name: string; description: string; status: string; agreement_amount: number; budget: number; progress: number; city: string; address: string; expected_end_date: string | null; client_id: string | null };
type StageRow = { id: string; name: string; status: string; sort_order: number; progress: number };

export function ProjectDetailPage({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<ProjectRow | null>(null);
  const [stages, setStages] = useState<StageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stageName, setStageName] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    const [projectResult, stageResult] = await Promise.all([
      supabase.from("projects").select("*").eq("id", projectId).maybeSingle(),
      supabase.from("project_stages").select("*").eq("project_id", projectId).order("sort_order"),
    ]);
    setProject(projectResult.data as ProjectRow | null);
    setStages((stageResult.data ?? []) as StageRow[]);
    setError(projectResult.error?.message ?? stageResult.error?.message ?? null);
    setLoading(false);
  }, [projectId]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function addStage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stageName.trim()) return;
    const { error: insertError } = await supabase.from("project_stages").insert({ project_id: projectId, name: stageName.trim(), sort_order: stages.length });
    if (insertError) setError(insertError.message);
    else { setStageName(""); setDialogOpen(false); await refresh(); }
  }

  async function updateStage(stage: StageRow, status: string) {
    const progress = status === "done" ? 100 : status === "in_progress" ? Math.max(1, stage.progress) : 0;
    const { error: updateError } = await supabase.from("project_stages").update({ status, progress }).eq("id", stage.id);
    if (updateError) setError(updateError.message);
    else await refresh();
  }

  if (loading) return <div className="grid min-h-64 place-items-center text-sm text-muted-foreground">Loading project…</div>;
  if (!project) return <EmptyState title="Project not found" description="This project may have been removed or is not shared with your account." action={<Button asChild variant="outline"><Link to="/projects"><ArrowLeft /> Projects</Link></Button>} />;

  return (
    <>
      <PageHeader eyebrow="Project details" title={project.name} description={[project.address, project.city].filter(Boolean).join(", ") || project.description} actions={<Button asChild variant="outline"><Link to="/projects"><ArrowLeft /> All projects</Link></Button>} />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Agreement value" value={formatINR(project.agreement_amount)} icon={Plus} />
        <MetricTile label="Budget" value={formatINR(project.budget)} icon={Plus} tone="info" />
        <MetricTile label="Progress" value={`${project.progress}%`} icon={Plus} tone="success" />
        <MetricTile label="Expected completion" value={formatDate(project.expected_end_date)} icon={Plus} tone="warning" />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]">
        <section className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4"><div><h2 className="font-display font-semibold">Project stages</h2><p className="mt-1 text-xs text-muted-foreground">Ordered work milestones and completion progress.</p></div><Button size="sm" onClick={() => setDialogOpen(true)}><Plus /> Add stage</Button></div>
          {stages.length === 0 ? <EmptyState title="No stages added" description="Add milestones to track project progress." /> : <div className="divide-y divide-border">{stages.map((stage, index) => <div key={stage.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold tabular-nums">{index + 1}</span><div className="min-w-0 flex-1"><p className="font-semibold">{stage.name}</p><div className="mt-2 flex items-center gap-3"><Progress value={stage.progress} className="h-1.5 flex-1" /><span className="w-9 text-right text-xs tabular-nums">{stage.progress}%</span></div></div><Select value={stage.status} onValueChange={(status) => void updateStage(stage, status)}><SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger><SelectContent>{["pending", "in_progress", "done"].map((status) => <SelectItem key={status} value={status}>{labelFor(status)}</SelectItem>)}</SelectContent></Select></div>)}</div>}
        </section>
          <section className="rounded-lg border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-3"><h2 className="font-display font-semibold">Project status</h2><StatusPill status={project.status} /></div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{project.description || "No scope notes have been added."}</p>
          <div className="mt-5 border-t border-border pt-4"><p className="section-label">Overall progress</p><div className="mt-3 flex items-center gap-3"><Progress value={project.progress} className="h-2 flex-1" /><span className="text-sm font-semibold tabular-nums">{project.progress}%</span></div></div>
        </section>
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent><DialogHeader><DialogTitle>Add project stage</DialogTitle><DialogDescription>Add a milestone to this project.</DialogDescription></DialogHeader><form onSubmit={addStage} className="space-y-4"><div className="space-y-2"><Label htmlFor="stage-name">Stage name</Label><Input id="stage-name" required value={stageName} onChange={(event) => setStageName(event.target.value)} placeholder="Foundation" /></div><DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">Add stage</Button></DialogFooter></form></DialogContent></Dialog>
    </>
  );
}