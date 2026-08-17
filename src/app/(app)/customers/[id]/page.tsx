"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Briefcase,
  CheckSquare,
  MessageSquare,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCurrency } from "@/lib/utils";

type Tag = { id: string; name: string; color: string };
type Status = { id: string; name: string; color: string };
type Company = { id: string; name: string };
type CustomFieldDef = {
  id: string;
  label: string;
  key: string;
  fieldType: string;
  options: string[] | null;
  required: boolean;
};
type CustomFieldValue = {
  id: string;
  definitionId: string;
  value: unknown;
  definition: CustomFieldDef;
};
type InteractionType = { id: string; name: string; color: string };
type Interaction = {
  id: string;
  title: string;
  description: string | null;
  outcome: string | null;
  occurredAt: string;
  type: InteractionType;
  createdBy: { id: string; name: string };
};
type Task = {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  priority: string;
  status: string;
  assignedTo: { id: string; name: string } | null;
};
type Opportunity = {
  id: string;
  title: string;
  value: string | number | null;
  stage: { id: string; name: string; color: string };
};
type Customer = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  jobTitle: string | null;
  source: string | null;
  notes: string | null;
  createdAt: string;
  nextFollowUpAt: string | null;
  status: Status | null;
  company: Company | null;
  tags: { tag: Tag }[];
  interactions: Interaction[];
  tasks: Task[];
  opportunities: Opportunity[];
  customFieldValues: CustomFieldValue[];
};

function toIsoDate(value: string) {
  if (!value) return null;
  return new Date(value.includes("T") ? value : `${value}T12:00:00.000Z`).toISOString();
}

function formatCustomValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [customDefs, setCustomDefs] = useState<CustomFieldDef[]>([]);
  const [interactionTypes, setInteractionTypes] = useState<InteractionType[]>([]);

  const [editOpen, setEditOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    jobTitle: "",
    source: "",
    notes: "",
    statusId: "",
    companyId: "",
    nextFollowUpAt: "",
    tagIds: [] as string[],
    customFields: {} as Record<string, string | boolean>,
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/customers/${id}`);
    if (!res.ok) {
      setCustomer(null);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setCustomer(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function openEdit() {
    if (!customer) return;
    const [statusRes, tagRes, companyRes, fieldRes] = await Promise.all([
      fetch("/api/settings/customer-statuses"),
      fetch("/api/tags"),
      fetch("/api/companies"),
      fetch("/api/settings/custom-fields?entityType=CUSTOMER"),
    ]);
    const statusList = await statusRes.json();
    const tagList = await tagRes.json();
    const companyList = await companyRes.json();
    const fieldList = await fieldRes.json();
    setStatuses(statusList);
    setTags(tagList);
    setCompanies(companyList);
    setCustomDefs(fieldList);

    const customFields: Record<string, string | boolean> = {};
    for (const def of fieldList as CustomFieldDef[]) {
      const existing = customer.customFieldValues.find(
        (v) => v.definitionId === def.id
      );
      if (def.fieldType === "CHECKBOX") {
        customFields[def.id] = Boolean(existing?.value);
      } else if (Array.isArray(existing?.value)) {
        customFields[def.id] = (existing?.value as string[]).join(", ");
      } else {
        customFields[def.id] = existing?.value != null ? String(existing.value) : "";
      }
    }

    setEditForm({
      fullName: customer.fullName,
      email: customer.email || "",
      phone: customer.phone || "",
      jobTitle: customer.jobTitle || "",
      source: customer.source || "",
      notes: customer.notes || "",
      statusId: customer.status?.id || "",
      companyId: customer.company?.id || "",
      nextFollowUpAt: customer.nextFollowUpAt
        ? format(new Date(customer.nextFollowUpAt), "yyyy-MM-dd")
        : "",
      tagIds: customer.tags.map((t) => t.tag.id),
      customFields,
    });
    setEditOpen(true);
  }

  async function openLog() {
    const res = await fetch("/api/settings/interaction-types");
    setInteractionTypes(await res.json());
    setLogOpen(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const customFields: Record<string, string | number | boolean | string[] | null> = {};
    for (const def of customDefs) {
      const raw = editForm.customFields[def.id];
      if (def.fieldType === "CHECKBOX") {
        customFields[def.id] = Boolean(raw);
      } else if (def.fieldType === "NUMBER" || def.fieldType === "CURRENCY") {
        customFields[def.id] = raw === "" || raw === undefined ? null : Number(raw);
      } else if (def.fieldType === "MULTI_SELECT") {
        customFields[def.id] =
          typeof raw === "string" && raw
            ? raw.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
      } else {
        customFields[def.id] = typeof raw === "string" ? raw || null : null;
      }
    }

    const res = await fetch(`/api/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: editForm.fullName,
        email: editForm.email,
        phone: editForm.phone,
        jobTitle: editForm.jobTitle,
        source: editForm.source,
        notes: editForm.notes,
        statusId: editForm.statusId || null,
        companyId: editForm.companyId || null,
        nextFollowUpAt: toIsoDate(editForm.nextFollowUpAt),
        tagIds: editForm.tagIds,
        customFields,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to update customer");
      return;
    }
    toast.success("Customer updated");
    setEditOpen(false);
    load();
  }

  async function logInteraction(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: id,
        typeId: String(form.get("typeId")),
        title: String(form.get("title")),
        description: String(form.get("description") || ""),
        outcome: String(form.get("outcome") || ""),
        occurredAt: form.get("occurredAt")
          ? toIsoDate(String(form.get("occurredAt")))
          : undefined,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to log interaction");
      return;
    }
    toast.success("Interaction logged");
    setLogOpen(false);
    load();
  }

  async function createTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: String(form.get("title")),
        description: String(form.get("description") || ""),
        dueAt: toIsoDate(String(form.get("dueAt") || "")),
        priority: String(form.get("priority") || "MEDIUM"),
        customerId: id,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to create task");
      return;
    }
    toast.success("Task created");
    setTaskOpen(false);
    load();
  }

  async function deleteCustomer() {
    const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete customer");
      return;
    }
    toast.success("Customer deleted");
    router.push("/customers");
  }

  const upcomingTasks = useMemo(
    () => customer?.tasks.filter((t) => t.status !== "COMPLETED") || [],
    [customer]
  );
  const completedTasks = useMemo(
    () => customer?.tasks.filter((t) => t.status === "COMPLETED") || [],
    [customer]
  );
  const timeline = useMemo(() => {
    if (!customer) return [];
    return [...customer.interactions].sort(
      (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
    );
  }, [customer]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading customer...
      </div>
    );
  }

  if (!customer) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="Customer not found"
        description="This contact may have been deleted."
        action={
          <Button variant="outline" onClick={() => router.push("/customers")}>
            <ArrowLeft className="h-4 w-4" />
            Back to customers
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        className="mb-2"
        onClick={() => router.push("/customers")}
      >
        <ArrowLeft className="h-4 w-4" />
        Customers
      </Button>

      <PageHeader
        title={customer.fullName}
        description={customer.jobTitle || customer.email || undefined}
        actions={
          <>
            {customer.status ? (
              <Badge
                style={{
                  backgroundColor: `${customer.status.color}22`,
                  color: customer.status.color,
                }}
              >
                {customer.status.name}
              </Badge>
            ) : null}
            <Button variant="outline" onClick={openEdit}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={openLog}>
              <MessageSquare className="h-4 w-4" />
              Log interaction
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <InfoRow label="Email" value={customer.email} />
              <InfoRow label="Phone" value={customer.phone} />
              <InfoRow label="Job title" value={customer.jobTitle} />
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-400">
                  Company
                </div>
                {customer.company ? (
                  <Link
                    href={`/companies/${customer.company.id}`}
                    className="font-medium text-teal-700 hover:underline"
                  >
                    {customer.company.name}
                  </Link>
                ) : (
                  <div className="text-slate-700">—</div>
                )}
              </div>
              <InfoRow label="Source" value={customer.source} />
              <InfoRow label="Notes" value={customer.notes} />
              <div>
                <div className="text-xs uppercase tracking-wide text-slate-400">
                  Tags
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {customer.tags.length === 0 ? (
                    <span className="text-slate-700">—</span>
                  ) : (
                    customer.tags.map(({ tag }) => (
                      <Badge
                        key={tag.id}
                        style={{
                          backgroundColor: `${tag.color}22`,
                          color: tag.color,
                        }}
                      >
                        {tag.name}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              {customer.customFieldValues.map((cf) => (
                <InfoRow
                  key={cf.id}
                  label={cf.definition.label}
                  value={formatCustomValue(cf.value)}
                />
              ))}
              <InfoRow
                label="Next follow-up"
                value={
                  customer.nextFollowUpAt
                    ? format(new Date(customer.nextFollowUpAt), "MMM d, yyyy")
                    : null
                }
              />
              <InfoRow
                label="Created"
                value={format(new Date(customer.createdAt), "MMM d, yyyy")}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Interaction timeline</CardTitle>
              <Button size="sm" variant="outline" onClick={openLog}>
                <Plus className="h-4 w-4" />
                Log
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {timeline.length === 0 ? (
                <p className="text-sm text-slate-500">No interactions yet.</p>
              ) : (
                timeline.map((i) => (
                  <div
                    key={i.id}
                    className="rounded-lg border border-slate-100 px-3 py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          {i.title}
                        </div>
                        {i.description ? (
                          <p className="mt-1 text-sm text-slate-600">
                            {i.description}
                          </p>
                        ) : null}
                        {i.outcome ? (
                          <p className="mt-1 text-xs text-slate-500">
                            Outcome: {i.outcome}
                          </p>
                        ) : null}
                      </div>
                      <Badge
                        style={{
                          backgroundColor: `${i.type.color}22`,
                          color: i.type.color,
                        }}
                      >
                        {i.type.name}
                      </Badge>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                      {format(new Date(i.occurredAt), "MMM d, yyyy · h:mm a")} ·{" "}
                      {i.createdBy.name}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Tasks</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setTaskOpen(true)}>
                <Plus className="h-4 w-4" />
                Add task
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Upcoming
                </div>
                {upcomingTasks.length === 0 ? (
                  <p className="text-sm text-slate-500">No open tasks.</p>
                ) : (
                  <div className="space-y-2">
                    {upcomingTasks.map((t) => (
                      <TaskRow key={t.id} task={t} />
                    ))}
                  </div>
                )}
              </div>
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Completed
                </div>
                {completedTasks.length === 0 ? (
                  <p className="text-sm text-slate-500">No completed tasks.</p>
                ) : (
                  <div className="space-y-2">
                    {completedTasks.map((t) => (
                      <TaskRow key={t.id} task={t} />
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {customer.opportunities.length === 0 ? (
                <p className="text-sm text-slate-500">No opportunities linked.</p>
              ) : (
                customer.opportunities.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {o.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {formatCurrency(o.value)}
                      </div>
                    </div>
                    <Badge
                      style={{
                        backgroundColor: `${o.stage.color}22`,
                        color: o.stage.color,
                      }}
                    >
                      {o.stage.name}
                    </Badge>
                  </div>
                ))
              )}
              <Link
                href="/pipeline"
                className="inline-block text-sm font-medium text-teal-700 hover:underline"
              >
                Open pipeline →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit customer</DialogTitle>
            <DialogDescription>Update contact details and tags.</DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={saveEdit}>
            <div className="space-y-2">
              <Label>Full name</Label>
              <Input
                value={editForm.fullName}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, fullName: e.target.value }))
                }
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Job title</Label>
                <Input
                  value={editForm.jobTitle}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, jobTitle: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Source</Label>
                <Input
                  value={editForm.source}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, source: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  value={editForm.statusId}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, statusId: e.target.value }))
                  }
                >
                  <option value="">None</option>
                  {statuses.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <select
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  value={editForm.companyId}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, companyId: e.target.value }))
                  }
                >
                  <option value="">None</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Next follow-up</Label>
              <Input
                type="date"
                value={editForm.nextFollowUpAt}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, nextFollowUpAt: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, notes: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const checked = editForm.tagIds.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setEditForm((f) => ({
                            ...f,
                            tagIds: checked
                              ? f.tagIds.filter((x) => x !== t.id)
                              : [...f.tagIds, t.id],
                          }))
                        }
                      />
                      {t.name}
                    </label>
                  );
                })}
              </div>
            </div>
            {customDefs.map((def) => (
              <div key={def.id} className="space-y-2">
                <Label>
                  {def.label}
                  {def.required ? " *" : ""}
                </Label>
                {def.fieldType === "CHECKBOX" ? (
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={Boolean(editForm.customFields[def.id])}
                      onChange={(e) =>
                        setEditForm((f) => ({
                          ...f,
                          customFields: {
                            ...f.customFields,
                            [def.id]: e.target.checked,
                          },
                        }))
                      }
                    />
                    Enabled
                  </label>
                ) : def.fieldType === "DROPDOWN" && Array.isArray(def.options) ? (
                  <select
                    className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    value={String(editForm.customFields[def.id] || "")}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        customFields: {
                          ...f.customFields,
                          [def.id]: e.target.value,
                        },
                      }))
                    }
                  >
                    <option value="">Select...</option>
                    {def.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    type={
                      def.fieldType === "NUMBER" || def.fieldType === "CURRENCY"
                        ? "number"
                        : def.fieldType === "DATE"
                          ? "date"
                          : "text"
                    }
                    value={String(editForm.customFields[def.id] ?? "")}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        customFields: {
                          ...f.customFields,
                          [def.id]: e.target.value,
                        },
                      }))
                    }
                    required={def.required}
                  />
                )}
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={logOpen} onOpenChange={setLogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log interaction</DialogTitle>
            <DialogDescription>
              Record a call, email, meeting, or note for this contact.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={logInteraction}>
            <div className="space-y-2">
              <Label>Type</Label>
              <select
                name="typeId"
                required
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                defaultValue=""
              >
                <option value="" disabled>
                  Select type
                </option>
                {interactionTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outcome">Outcome</Label>
              <Input id="outcome" name="outcome" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="occurredAt">Occurred at</Label>
              <Input id="occurredAt" name="occurredAt" type="datetime-local" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setLogOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>{saving ? "Saving..." : "Log interaction"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create task</DialogTitle>
            <DialogDescription>Add a follow-up for this customer.</DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={createTask}>
            <div className="space-y-2">
              <Label htmlFor="taskTitle">Title</Label>
              <Input id="taskTitle" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taskDesc">Description</Label>
              <Textarea id="taskDesc" name="description" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dueAt">Due date</Label>
                <Input id="dueAt" name="dueAt" type="date" />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <select
                  name="priority"
                  defaultValue="MEDIUM"
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setTaskOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>{saving ? "Saving..." : "Create task"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete customer?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes {customer.fullName} and related timeline data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteCustomer}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-slate-700 whitespace-pre-wrap">{value || "—"}</div>
    </div>
  );
}

function TaskRow({ task }: { task: Task }) {
  const overdue =
    task.dueAt &&
    new Date(task.dueAt) < new Date() &&
    task.status !== "COMPLETED";
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
          {task.status === "COMPLETED" ? (
            <CheckSquare className="h-3.5 w-3.5 text-teal-600" />
          ) : (
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
          )}
          {task.title}
        </div>
        <div className="text-xs text-slate-500">
          {task.assignedTo?.name || "Unassigned"} · {task.priority}
        </div>
      </div>
      {task.dueAt ? (
        <Badge className={overdue ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-700"}>
          {format(new Date(task.dueAt), "MMM d")}
        </Badge>
      ) : null}
    </div>
  );
}
