"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Customer = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  jobTitle: string | null;
  source: string | null;
  createdAt: string;
  lastInteractionAt: string | null;
  nextFollowUpAt: string | null;
  status: { id: string; name: string; color: string } | null;
  company: { id: string; name: string } | null;
  tags: { tag: { id: string; name: string; color: string } }[];
};

type Status = { id: string; name: string; color: string };
type Tag = { id: string; name: string; color: string };
type Company = { id: string; name: string };

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [q, setQ] = useState("");
  const [statusId, setStatusId] = useState("all");
  const [tagId, setTagId] = useState("all");
  const [sort, setSort] = useState("createdAt");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (statusId !== "all") params.set("statusId", statusId);
    if (tagId !== "all") params.set("tagId", tagId);
    params.set("sort", sort);
    params.set("order", sort === "fullName" ? "asc" : "desc");

    const [custRes, statusRes, tagRes, companyRes] = await Promise.all([
      fetch(`/api/customers?${params}`),
      fetch("/api/settings/customer-statuses"),
      fetch("/api/tags"),
      fetch("/api/companies"),
    ]);
    setCustomers(await custRes.json());
    setStatuses(await statusRes.json());
    setTags(await tagRes.json());
    setCompanies(await companyRes.json());
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, statusId, tagId, sort]);

  const filteredCount = useMemo(() => customers.length, [customers]);

  async function createCustomer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      fullName: String(form.get("fullName")),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || ""),
      jobTitle: String(form.get("jobTitle") || ""),
      source: String(form.get("source") || ""),
      notes: String(form.get("notes") || ""),
      statusId: String(form.get("statusId") || "") || null,
      companyId: String(form.get("companyId") || "") || null,
    };
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to create customer");
      return;
    }
    const customer = await res.json();
    toast.success("Customer created");
    setOpen(false);
    router.push(`/customers/${customer.id}`);
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        description={`${filteredCount} contact${filteredCount === 1 ? "" : "s"}`}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add customer
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <Input
          placeholder="Search name, email, phone..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select value={statusId} onValueChange={setStatusId}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tagId} onValueChange={setTagId}>
          <SelectTrigger>
            <SelectValue placeholder="Tag" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tags</SelectItem>
            {tags.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger>
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Newest</SelectItem>
            <SelectItem value="fullName">Name</SelectItem>
            <SelectItem value="lastInteractionAt">Last interaction</SelectItem>
            <SelectItem value="nextFollowUpAt">Next follow-up</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading customers...
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Add your first contact to start building a relationship timeline."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Add customer
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Tags</th>
                <th className="px-4 py-3 font-medium">Last interaction</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-slate-100 hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/customers/${c.id}`}
                      className="font-medium text-slate-900 hover:text-teal-700"
                    >
                      {c.fullName}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {c.email || c.phone || "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.company?.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {c.status ? (
                      <Badge
                        style={{
                          backgroundColor: `${c.status.color}22`,
                          color: c.status.color,
                        }}
                      >
                        {c.status.name}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.tags.slice(0, 3).map(({ tag }) => (
                        <Badge
                          key={tag.id}
                          style={{
                            backgroundColor: `${tag.color}22`,
                            color: tag.color,
                          }}
                        >
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.lastInteractionAt
                      ? format(new Date(c.lastInteractionAt), "MMM d, yyyy")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New customer</DialogTitle>
            <DialogDescription>
              Capture the essentials now — you can enrich the profile later.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={createCustomer}>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" name="fullName" required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job title</Label>
                <Input id="jobTitle" name="jobTitle" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input id="source" name="source" placeholder="Referral, web..." />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  name="statusId"
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  defaultValue=""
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
                  name="companyId"
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  defaultValue=""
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
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>
                {saving ? "Saving..." : "Create customer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
