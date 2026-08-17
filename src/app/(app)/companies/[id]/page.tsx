"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Building2, Pencil, Trash2 } from "lucide-react";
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
type CustomFieldValue = {
  id: string;
  definitionId: string;
  value: unknown;
  definition: { id: string; label: string };
};
type Company = {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  createdAt: string;
  tags: { tag: Tag }[];
  customers: {
    id: string;
    fullName: string;
    email: string | null;
    status: { id: string; name: string; color: string } | null;
  }[];
  interactions: {
    id: string;
    title: string;
    occurredAt: string;
    type: { name: string; color: string };
    customer: { id: string; fullName: string };
    createdBy: { name: string };
  }[];
  opportunities: {
    id: string;
    title: string;
    value: string | number | null;
    stage: { name: string; color: string };
    customer: { id: string; fullName: string } | null;
  }[];
  customFieldValues: CustomFieldValue[];
};

function formatCustomValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export default function CompanyDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [company, setCompany] = useState<Company | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    industry: "",
    website: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
    tagIds: [] as string[],
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/companies/${id}`);
    if (!res.ok) {
      setCompany(null);
      setLoading(false);
      return;
    }
    setCompany(await res.json());
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function openEdit() {
    if (!company) return;
    const tagRes = await fetch("/api/tags");
    setTags(await tagRes.json());
    setEditForm({
      name: company.name,
      industry: company.industry || "",
      website: company.website || "",
      phone: company.phone || "",
      email: company.email || "",
      address: company.address || "",
      notes: company.notes || "",
      tagIds: company.tags.map((t) => t.tag.id),
    });
    setEditOpen(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/companies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to update company");
      return;
    }
    toast.success("Company updated");
    setEditOpen(false);
    load();
  }

  async function deleteCompany() {
    const res = await fetch(`/api/companies/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete company");
      return;
    }
    toast.success("Company deleted");
    router.push("/companies");
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading company...
      </div>
    );
  }

  if (!company) {
    return (
      <EmptyState
        icon={Building2}
        title="Company not found"
        description="This company may have been deleted."
        action={
          <Button variant="outline" onClick={() => router.push("/companies")}>
            <ArrowLeft className="h-4 w-4" />
            Back to companies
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
        onClick={() => router.push("/companies")}
      >
        <ArrowLeft className="h-4 w-4" />
        Companies
      </Button>

      <PageHeader
        title={company.name}
        description={company.industry || undefined}
        actions={
          <>
            <Button variant="outline" onClick={openEdit}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Company info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <InfoRow label="Email" value={company.email} />
            <InfoRow label="Phone" value={company.phone} />
            <InfoRow label="Website" value={company.website} />
            <InfoRow label="Address" value={company.address} />
            <InfoRow label="Notes" value={company.notes} />
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-400">
                Tags
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {company.tags.length === 0 ? (
                  <span className="text-slate-700">—</span>
                ) : (
                  company.tags.map(({ tag }) => (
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
            {company.customFieldValues?.map((cf) => (
              <InfoRow
                key={cf.id}
                label={cf.definition.label}
                value={formatCustomValue(cf.value)}
              />
            ))}
            <InfoRow
              label="Created"
              value={format(new Date(company.createdAt), "MMM d, yyyy")}
            />
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {company.customers.length === 0 ? (
                <p className="text-sm text-slate-500">No contacts linked.</p>
              ) : (
                company.customers.map((c) => (
                  <Link
                    key={c.id}
                    href={`/customers/${c.id}`}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 hover:bg-slate-50"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {c.fullName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {c.email || "—"}
                      </div>
                    </div>
                    {c.status ? (
                      <Badge
                        style={{
                          backgroundColor: `${c.status.color}22`,
                          color: c.status.color,
                        }}
                      >
                        {c.status.name}
                      </Badge>
                    ) : null}
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent interactions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {company.interactions.length === 0 ? (
                <p className="text-sm text-slate-500">No interactions yet.</p>
              ) : (
                company.interactions.map((i) => (
                  <div
                    key={i.id}
                    className="rounded-lg border border-slate-100 px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium text-slate-900">
                        {i.title}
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
                    <div className="mt-1 text-xs text-slate-500">
                      <Link
                        href={`/customers/${i.customer.id}`}
                        className="hover:underline"
                      >
                        {i.customer.fullName}
                      </Link>
                      {" · "}
                      {format(new Date(i.occurredAt), "MMM d, yyyy")}
                      {" · "}
                      {i.createdBy.name}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {company.opportunities.length === 0 ? (
                <p className="text-sm text-slate-500">No opportunities.</p>
              ) : (
                company.opportunities.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {o.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {o.customer?.fullName || "No customer"} ·{" "}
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
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit company</DialogTitle>
            <DialogDescription>Update company details and tags.</DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={saveEdit}>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, name: e.target.value }))
                }
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Industry</Label>
                <Input
                  value={editForm.industry}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, industry: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  value={editForm.website}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, website: e.target.value }))
                  }
                />
              </div>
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
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={editForm.address}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, address: e.target.value }))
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
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete company?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes {company.name}. Contacts will be unlinked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteCompany}>Delete</AlertDialogAction>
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
      <div className="whitespace-pre-wrap text-slate-700">{value || "—"}</div>
    </div>
  );
}
