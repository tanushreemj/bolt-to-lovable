import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Download, FileText, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageHeader } from "@/components/page-kit";
import { formatDate } from "@/lib/format";
import { createFileUrl, uploadUserFile } from "@/lib/storage";
import { useAuth } from "@/context/auth-context";
import { fetchAllPages } from "@/lib/paginated";

type DocumentRow = { id: string; owner_id: string; client_id: string | null; project_id: string | null; name: string; doc_type: string; storage_path: string; size_bytes: number; mime: string; created_at: string };
type Choice = { id: string; name: string };

export function DocumentsPage({ scanner = false }: { scanner?: boolean }) {
  const { user, profile } = useAuth();
  const contractor = profile?.role === "contractor";
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [clients, setClients] = useState<Choice[]>([]);
  const [projects, setProjects] = useState<Choice[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState("other");
  const [clientId, setClientId] = useState("");
  const [projectId, setProjectId] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [documentsRows, clientRows, projectRows] = await Promise.all([
        fetchAllPages<DocumentRow>(async (start, end) => {
          const { data, error: queryError } = await supabase.from("documents").select("*").order("created_at", { ascending: false }).range(start, end);
          return { data: data as DocumentRow[] | null, error: queryError };
        }),
        fetchAllPages<Choice>(async (start, end) => {
          const { data, error: queryError } = await supabase.from("clients").select("id,name").range(start, end);
          return { data: data as Choice[] | null, error: queryError };
        }),
        fetchAllPages<Choice>(async (start, end) => {
          const { data, error: queryError } = await supabase.from("projects").select("id,name").range(start, end);
          return { data: data as Choice[] | null, error: queryError };
        }),
      ]);
      setError(null);
      setDocuments(documentsRows);
      setClients(clientRows);
      setProjects(projectRows);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load stored documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const clientById = useMemo(() => new Map(clients.map((client) => [client.id, client.name])), [clients]);
  const projectById = useMemo(() => new Map(projects.map((project) => [project.id, project.name])), [projects]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !file) return;
    setBusy(true);
    setError(null);
    try {
      const path = await uploadUserFile("buildpilot-docs", user.id, file);
      const { error: insertError } = await supabase.from("documents").insert({
        owner_id: user.id,
        client_id: clientId || null,
        project_id: projectId || null,
        name: name.trim() || file.name,
        doc_type: kind,
        storage_path: path,
        size_bytes: file.size,
        mime: file.type,
      });
      if (insertError) throw new Error(insertError.message);
      setOpen(false);
      setFile(null);
      setName("");
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not upload this file.");
    } finally {
      setBusy(false);
    }
  }

  async function openDocument(document: DocumentRow) {
    try {
      const url = await createFileUrl("buildpilot-docs", document.storage_path);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not open this file.");
    }
  }

  async function removeDocument(document: DocumentRow) {
    if (!window.confirm(`Delete ${document.name}?`)) return;
    const { error: removeError } = await supabase.storage.from("buildpilot-docs").remove([document.storage_path]);
    if (removeError) { setError(removeError.message); return; }
    const { error: rowError } = await supabase.from("documents").delete().eq("id", document.id);
    if (rowError) setError(rowError.message);
    else await refresh();
  }

  return (
    <>
      <PageHeader
        eyebrow={scanner ? "Document capture" : "Private files"}
        title={scanner ? "Document scanner" : "Documents"}
        description={scanner ? "Upload a receipt, bill, or project file and enter its details manually. Text recognition is not enabled." : "Store project files privately and share selected documents with linked clients."}
        actions={contractor ? <Button onClick={() => setOpen(true)}><Plus /> Upload file</Button> : undefined}
      />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
        {loading ? <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading files…</div> : documents.length === 0 ? (
          <EmptyState title="No documents yet" description={contractor ? "Upload a project document, invoice, or payment receipt to begin the file cabinet." : "Files your contractor shares with your account will appear here."} icon={FileText} action={contractor ? <Button onClick={() => setOpen(true)}><Plus /> Upload first file</Button> : undefined} />
        ) : (
          <Table className="min-w-[700px]">
            <TableHeader><TableRow><TableHead>File</TableHead><TableHead>Type</TableHead><TableHead>Project</TableHead><TableHead>Shared with</TableHead><TableHead>Added</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>{documents.map((document) => (
              <TableRow key={document.id}>
                <TableCell><div className="flex min-w-0 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><FileText className="size-4" /></span><div className="min-w-0"><p className="max-w-[280px] truncate font-semibold">{document.name}</p><p className="text-xs text-muted-foreground">{Math.max(1, Math.round(document.size_bytes / 1024))} KB</p></div></div></TableCell>
                <TableCell className="capitalize">{document.doc_type.replaceAll("_", " ")}</TableCell>
                <TableCell>{document.project_id ? projectById.get(document.project_id) ?? "Linked project" : "—"}</TableCell>
                <TableCell>{document.client_id ? clientById.get(document.client_id) ?? "Linked client" : "Private"}</TableCell>
                <TableCell>{formatDate(document.created_at)}</TableCell>
                <TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Open ${document.name}`} onClick={() => void openDocument(document)}><Download /></Button>{contractor && document.owner_id === user?.id && <Button variant="ghost" size="icon" aria-label={`Delete ${document.name}`} onClick={() => void removeDocument(document)}><Trash2 className="text-destructive" /></Button>}</div></TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload a document</DialogTitle><DialogDescription>Files are private unless you link them to a client record.</DialogDescription></DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="document-file">File</Label><Input id="document-file" type="file" required accept="image/*,application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></div>
            <div className="space-y-2"><Label htmlFor="document-display-name">Display name</Label><Input id="document-display-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Use the original file name" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="document-type">Document type</Label><Select value={kind} onValueChange={setKind}><SelectTrigger id="document-type"><SelectValue /></SelectTrigger><SelectContent>{["receipt", "invoice", "contract", "plan", "photo", "other"].map((value) => <SelectItem key={value} value={value}>{value[0]?.toUpperCase()}{value.slice(1)}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label htmlFor="document-project">Project</Label><Select value={projectId || "none"} onValueChange={(value) => setProjectId(value === "none" ? "" : value)}><SelectTrigger id="document-project"><SelectValue placeholder="Private file" /></SelectTrigger><SelectContent><SelectItem value="none">No project</SelectItem>{projects.map((project) => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="document-client">Share with client</Label><Select value={clientId || "none"} onValueChange={(value) => setClientId(value === "none" ? "" : value)}><SelectTrigger id="document-client"><SelectValue placeholder="Keep private" /></SelectTrigger><SelectContent><SelectItem value="none">Keep private</SelectItem>{clients.map((client) => <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={busy || !file}>{busy ? "Uploading…" : "Upload"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}