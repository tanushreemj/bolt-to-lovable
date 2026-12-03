import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import type { ReferenceTable, ResourceDefinition, ResourceField } from "@/lib/resource-definitions";
import { useAuth } from "@/context/auth-context";
import { uploadUserFile } from "@/lib/storage";
import { fetchAllPages } from "@/lib/paginated";

type DataRow = Record<string, unknown> & { id: string };
type RefOption = { value: string; label: string };
type DynamicResponse = { data: unknown; error: { message: string } | null };
interface DynamicQuery extends PromiseLike<DynamicResponse> {
  select(columns?: string): DynamicQuery;
  eq(column: string, value: unknown): DynamicQuery;
  order(column: string, options?: { ascending?: boolean }): DynamicQuery;
  range(start: number, end: number): DynamicQuery;
  insert(values: unknown): DynamicQuery;
  update(values: unknown): DynamicQuery;
  delete(): DynamicQuery;
  single(): DynamicQuery;
}
const dataClient = supabase as unknown as { from: (table: string) => DynamicQuery };

function displayValue(value: unknown, display?: string) {
  if (value === null || value === undefined || value === "") return "—";
  if (display === "money") return formatINR(String(value));
  if (display === "date") return formatDate(String(value));
  if (display === "status") return <StatusPill status={String(value)} />;
  if (display === "percent") return `${String(value)}%`;
  if (typeof value === "boolean") return value ? "Active" : "Inactive";
  return String(value);
}

function toInputValue(value: unknown) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" && value.includes("T")) return value.slice(0, 10);
  return String(value);
}

async function loadReference(table: ReferenceTable): Promise<RefOption[]> {
  const { data } = await dataClient.from(table).select("id,name");
  const rows = Array.isArray(data) ? data as { id: string; name: string }[] : [];
  return rows.map((row) => ({ value: row.id, label: row.name }));
}

function ResourceFieldControl({
  field,
  value,
  options,
  fileValues,
  onChange,
  onFileChange,
}: {
  field: ResourceField;
  value: string;
  options: RefOption[];
  fileValues: File[];
  onChange: (value: string) => void;
  onFileChange: (files: File[]) => void;
}) {
  if (field.kind === "file") {
    return <div className="space-y-2"><Input type="file" accept="image/*" multiple={field.multiple} onChange={(event) => onFileChange(Array.from(event.target.files ?? []))} />{fileValues.length > 0 && <p className="text-xs text-muted-foreground">Selected: {fileValues.map((file) => file.name).join(", ")}</p>}{fileValues.length === 0 && value && <p className="text-xs text-muted-foreground">An image is attached. Choose another file to replace it.</p>}</div>;
  }
  if (field.kind === "textarea") {
    return <Textarea id={field.name} required={field.required} value={value} onChange={(event) => onChange(event.target.value)} placeholder={field.placeholder} rows={3} />;
  }
  if (field.kind === "select") {
    const values = field.reference ? options : (field.options ?? []).map((option) => ({ value: option, label: labelFor(option) }));
    return (
      <Select value={value || "none"} onValueChange={(next) => onChange(next === "none" ? "" : next)}>
        <SelectTrigger id={field.name}><SelectValue placeholder={`Choose ${field.label.toLowerCase()}`} /></SelectTrigger>
        <SelectContent>
          {!field.required && <SelectItem value="none">Unassigned</SelectItem>}
          {values.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    );
  }
  return (
    <Input
      id={field.name}
      type={field.kind ?? "text"}
      required={field.required}
      min={field.kind === "number" ? "0" : undefined}
      step={field.kind === "number" ? "any" : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={field.placeholder}
    />
  );
}

export function ResourcePage({ resource }: { resource: ResourceDefinition }) {
  const { user } = useAuth();
  const [rows, setRows] = useState<DataRow[]>([]);
  const [references, setReferences] = useState<Partial<Record<ReferenceTable, RefOption[]>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<DataRow | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File[]>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const allRows = await fetchAllPages<DataRow>(async (start, end) => {
        const { data, error } = await dataClient.from(resource.table).select("*").range(start, end);
        return { data: Array.isArray(data) ? data as DataRow[] : [], error };
      });
      setError(null);
      setRows(allRows);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load these records.");
    }
    setLoading(false);
  }, [resource.table]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const refs = [...new Set(resource.fields.map((field) => field.reference).filter((value): value is ReferenceTable => Boolean(value)))];
    if (refs.length === 0) return;
    let active = true;
    void Promise.all(refs.map(async (table) => [table, await loadReference(table)] as const)).then((entries) => {
      if (active) setReferences(Object.fromEntries(entries));
    });
    return () => { active = false; };
  }, [resource.fields]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => resource.searchKeys.some((key) => String(row[key] ?? "").toLowerCase().includes(term)));
  }, [rows, search, resource.searchKeys]);

  function openCreate() {
    setEditing(null);
    setForm({});
    setFiles({});
    setDialogOpen(true);
  }

  function openEdit(row: DataRow) {
    setEditing(row);
    setFiles({});
    setForm(Object.fromEntries(resource.fields.map((field) => [field.name, toInputValue(row[field.name])] )));
    setDialogOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const payload: Record<string, unknown> = {};
    for (const field of resource.fields) {
      if (field.kind === "file") continue;
      const value = form[field.name] ?? "";
      if (!value) {
        if (field.reference) payload[field.name] = null;
        continue;
      }
      payload[field.name] = field.kind === "number" ? Number(value) : field.name === "active" ? value === "true" : value;
    }
    if (user) {
      try {
        for (const field of resource.fields) {
          const file = files[field.name]?.[0];
          if (field.kind === "file" && field.name !== "gallery" && file && field.bucket) payload[field.name] = await uploadUserFile(field.bucket, user.id, file);
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not upload this file.");
        setSaving(false);
        return;
      }
    }
    if (resource.table === "purchases") {
      const qty = Number(payload["qty"] ?? 0);
      const unitPrice = Number(payload["unit_price"] ?? 0);
      payload["total_amount"] = qty * unitPrice;
    }
    if (resource.table === "notifications") payload["user_id"] = user?.id;

    let savedId = editing?.id;
    let saveError: { message: string } | null = null;
    if (editing) {
      const result = await dataClient.from(resource.table).update(payload).eq("id", editing.id);
      saveError = result.error;
    } else {
      const result = await dataClient.from(resource.table).insert(payload).select("id").single();
      saveError = result.error;
      if (result.data && typeof result.data === "object" && "id" in result.data && typeof result.data.id === "string") savedId = result.data.id;
    }
    if (saveError) {
      setError(saveError.message);
    } else {
      const galleryFiles = files["gallery"] ?? [];
      if (resource.table === "properties" && user && savedId && galleryFiles.length > 0) {
        const uploaded = await Promise.all(galleryFiles.map((file) => uploadUserFile("buildpilot-properties", user.id, file)));
        const { error: galleryError } = await dataClient.from("property_images").insert(uploaded.map((storagePath, index) => ({
          property_id: savedId,
          owner_id: user.id,
          storage_path: storagePath,
          sort_order: index,
          is_cover: false,
        })));
        if (galleryError) setError(galleryError.message);
      }
      if (resource.table === "properties" && editing && files["cover_image"]?.length && typeof editing["cover_image"] === "string") {
        await supabase.storage.from("buildpilot-properties").remove([editing["cover_image"]]);
      }
      setDialogOpen(false);
      await refresh();
    }
    setSaving(false);
  }

  async function removeRow(row: DataRow) {
    if (!window.confirm(`Remove this ${resource.title.toLowerCase()} record?`)) return;
    const { error: deleteError } = await dataClient.from(resource.table).delete().eq("id", row.id);
    if (deleteError) setError(deleteError.message);
    else await refresh();
  }

  const canCreate = resource.canCreate !== false;
  const canEdit = resource.canEdit !== false;
  const canDelete = resource.canDelete !== false;

  return (
    <>
      <PageHeader
        title={resource.title}
        description={resource.description}
        actions={canCreate ? <Button onClick={openCreate}><Plus /> Add record</Button> : undefined}
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" aria-label={`Search ${resource.title.toLowerCase()}`} placeholder="Search records" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <p className="text-xs text-muted-foreground sm:ml-auto">{filteredRows.length} {filteredRows.length === 1 ? "record" : "records"}</p>
      </div>
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-card">
        {loading ? (
          <div className="grid min-h-48 place-items-center text-sm text-muted-foreground">Loading records…</div>
        ) : filteredRows.length === 0 ? (
          <EmptyState title={search ? "No matching records" : `No ${resource.title.toLowerCase()} yet`} description={search ? "Try a different search." : "Records you add will appear here."} action={!search && canCreate ? <Button size="sm" onClick={openCreate}><Plus /> Add first record</Button> : undefined} />
        ) : (
          <Table className="min-w-[700px]">
            <TableHeader><TableRow>{resource.columns.map((column) => <TableHead key={column.name}>{column.label}</TableHead>)}{(canEdit || canDelete) && <TableHead className="w-24 text-right">Actions</TableHead>}</TableRow></TableHeader>
            <TableBody>
              {filteredRows.map((row) => {
                const owned = row["owner_id"] === user?.id || resource.table !== "market_rates";
                return (
                  <TableRow key={row.id}>
                    {resource.columns.map((column) => {
                      const raw = row[column.name];
                      const reference = resource.fields.find((field) => field.name === column.name)?.reference;
                      const refLabel = reference ? references[reference]?.find((option) => option.value === String(raw))?.label : null;
                      const rendered = refLabel ?? displayValue(raw, column.display);
                      const detailPath = resource.table === "projects" && column.name === "name"
                        ? `/projects/${row.id}`
                        : resource.table === "clients" && column.name === "name"
                          ? `/clients/${row.id}`
                          : null;
                      return <TableCell key={column.name} className="max-w-[260px] truncate">{detailPath ? <a href={detailPath} className="font-semibold text-primary hover:underline">{rendered}</a> : rendered}</TableCell>;
                    })}
                    {(canEdit || canDelete) && (
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {canEdit && owned && <Button variant="ghost" size="icon" aria-label={`Edit ${resource.title.toLowerCase()} record`} onClick={() => openEdit(row)}><Pencil /></Button>}
                          {canDelete && owned && <Button variant="ghost" size="icon" aria-label={`Delete ${resource.title.toLowerCase()} record`} onClick={() => void removeRow(row)}><Trash2 className="text-destructive" /></Button>}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${resource.title.toLowerCase()}` : `Add ${resource.title.toLowerCase()}`}</DialogTitle>
            <DialogDescription>Save the details for this workspace.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {resource.fields.map((field) => (
                <div key={field.name} className={field.kind === "textarea" ? "space-y-2 sm:col-span-2" : "space-y-2"}>
                  <Label htmlFor={field.name}>{field.label}{field.required && <span className="ml-1 text-destructive">*</span>}</Label>
                  <ResourceFieldControl
                    field={field}
                    value={form[field.name] ?? ""}
                    options={field.reference ? references[field.reference] ?? [] : []}
                    fileValues={files[field.name] ?? []}
                    onChange={(value) => setForm((current) => ({ ...current, [field.name]: value }))}
                    onFileChange={(selectedFiles) => setFiles((current) => ({ ...current, [field.name]: selectedFiles }))}
                  />
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save record"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}