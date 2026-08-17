"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { MessageSquare, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Interaction = {
  id: string;
  title: string;
  description: string | null;
  outcome: string | null;
  occurredAt: string;
  type: { id: string; name: string; color: string };
  customer: { id: string; fullName: string };
  company: { id: string; name: string } | null;
  createdBy: { id: string; name: string };
};

type Customer = { id: string; fullName: string };
type InteractionType = { id: string; name: string; color: string };

export default function InteractionsPage() {
  const [items, setItems] = useState<Interaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [types, setTypes] = useState<InteractionType[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    const res = await fetch(`/api/interactions?${params}`);
    setItems(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  async function openCreate() {
    const [custRes, typeRes] = await Promise.all([
      fetch("/api/customers"),
      fetch("/api/settings/interaction-types"),
    ]);
    setCustomers(await custRes.json());
    setTypes(await typeRes.json());
    setOpen(true);
  }

  async function createInteraction(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: String(form.get("customerId")),
        typeId: String(form.get("typeId")),
        title: String(form.get("title")),
        description: String(form.get("description") || ""),
        outcome: String(form.get("outcome") || ""),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to log interaction");
      return;
    }
    toast.success("Interaction logged");
    setOpen(false);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Interactions"
        description="Activity across all customers"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Log interaction
          </Button>
        }
      />

      <div className="mb-4 max-w-md">
        <Input
          placeholder="Search interactions..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading interactions...
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No interactions yet"
          description="Log calls, emails, and meetings to build a timeline."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Log interaction
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {items.map((i) => (
            <div
              key={i.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-slate-900">{i.title}</div>
                  {i.description ? (
                    <p className="mt-1 text-sm text-slate-600">{i.description}</p>
                  ) : null}
                  {i.outcome ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Outcome: {i.outcome}
                    </p>
                  ) : null}
                  <div className="mt-2 text-xs text-slate-500">
                    <Link
                      href={`/customers/${i.customer.id}`}
                      className="font-medium text-teal-700 hover:underline"
                    >
                      {i.customer.fullName}
                    </Link>
                    {i.company ? ` · ${i.company.name}` : ""}
                    {" · "}
                    {format(new Date(i.occurredAt), "MMM d, yyyy · h:mm a")}
                    {" · "}
                    {i.createdBy.name}
                  </div>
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
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log interaction</DialogTitle>
            <DialogDescription>
              Quick-add a touchpoint for any customer.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={createInteraction}>
            <div className="space-y-2">
              <Label>Customer</Label>
              <select
                name="customerId"
                required
                defaultValue=""
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="" disabled>
                  Select customer
                </option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select
                name="typeId"
                required
                defaultValue=""
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="" disabled>
                  Select type
                </option>
                {types.map((t) => (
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
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>
                {saving ? "Saving..." : "Log interaction"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
