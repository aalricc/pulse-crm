"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type Section =
  | "business"
  | "tags"
  | "statuses"
  | "interactionTypes"
  | "pipeline"
  | "customFields"
  | "users";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "business", label: "Business" },
  { id: "tags", label: "Tags" },
  { id: "statuses", label: "Customer statuses" },
  { id: "interactionTypes", label: "Interaction types" },
  { id: "pipeline", label: "Pipeline stages" },
  { id: "customFields", label: "Custom fields" },
  { id: "users", label: "Users" },
];

type Business = {
  id: string;
  name: string;
  logoUrl: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  currency: string;
  timezone: string;
  dateFormat: string;
};

type Tag = { id: string; name: string; color: string };
type Status = { id: string; name: string; color: string; order: number };
type InteractionType = {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  order: number;
};
type Stage = {
  id: string;
  name: string;
  color: string;
  order: number;
  isWon: boolean;
  isLost: boolean;
};
type CustomField = {
  id: string;
  entityType: string;
  label: string;
  key: string;
  fieldType: string;
  options: string[] | null;
  required: boolean;
  order: number;
};
type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export default function SettingsPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";
  const [section, setSection] = useState<Section>("business");

  return (
    <div>
      <PageHeader
        title="Settings"
        description={
          isAdmin
            ? "Manage your CRM configuration"
            : "View settings (admin required to edit)"
        }
      />

      <div className="flex flex-col gap-6 lg:flex-row">
        <nav className="flex shrink-0 gap-2 overflow-x-auto lg:w-52 lg:flex-col">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                section === s.id
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1">
          {section === "business" ? (
            <BusinessSection isAdmin={isAdmin} />
          ) : null}
          {section === "tags" ? <TagsSection isAdmin={isAdmin} /> : null}
          {section === "statuses" ? <StatusesSection isAdmin={isAdmin} /> : null}
          {section === "interactionTypes" ? (
            <InteractionTypesSection isAdmin={isAdmin} />
          ) : null}
          {section === "pipeline" ? (
            <PipelineSection isAdmin={isAdmin} />
          ) : null}
          {section === "customFields" ? (
            <CustomFieldsSection isAdmin={isAdmin} />
          ) : null}
          {section === "users" ? <UsersSection isAdmin={isAdmin} /> : null}
        </div>
      </div>
    </div>
  );
}

function BusinessSection({ isAdmin }: { isAdmin: boolean }) {
  const [business, setBusiness] = useState<Business | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/settings/business")
      .then((r) => r.json())
      .then(setBusiness);
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!business || !isAdmin) return;
    setSaving(true);
    const res = await fetch("/api/settings/business", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: business.name,
        email: business.email,
        phone: business.phone,
        address: business.address,
        currency: business.currency,
        timezone: business.timezone,
        dateFormat: business.dateFormat,
        logoUrl: business.logoUrl,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Failed to save business settings");
      return;
    }
    setBusiness(await res.json());
    toast.success("Business settings saved");
  }

  if (!business) {
    return <LoadingCard />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Business settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-3" onSubmit={save}>
          <Field label="Name">
            <Input
              value={business.name}
              disabled={!isAdmin}
              onChange={(e) =>
                setBusiness({ ...business, name: e.target.value })
              }
              required
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Email">
              <Input
                value={business.email || ""}
                disabled={!isAdmin}
                onChange={(e) =>
                  setBusiness({ ...business, email: e.target.value })
                }
              />
            </Field>
            <Field label="Phone">
              <Input
                value={business.phone || ""}
                disabled={!isAdmin}
                onChange={(e) =>
                  setBusiness({ ...business, phone: e.target.value })
                }
              />
            </Field>
          </div>
          <Field label="Address">
            <Textarea
              value={business.address || ""}
              disabled={!isAdmin}
              onChange={(e) =>
                setBusiness({ ...business, address: e.target.value })
              }
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Currency">
              <Input
                value={business.currency}
                disabled={!isAdmin}
                onChange={(e) =>
                  setBusiness({ ...business, currency: e.target.value })
                }
              />
            </Field>
            <Field label="Timezone">
              <Input
                value={business.timezone}
                disabled={!isAdmin}
                onChange={(e) =>
                  setBusiness({ ...business, timezone: e.target.value })
                }
              />
            </Field>
            <Field label="Date format">
              <Input
                value={business.dateFormat}
                disabled={!isAdmin}
                onChange={(e) =>
                  setBusiness({ ...business, dateFormat: e.target.value })
                }
              />
            </Field>
          </div>
          {isAdmin ? (
            <div className="flex justify-end pt-2">
              <Button disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}

function TagsSection({ isAdmin }: { isAdmin: boolean }) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#0d9488");

  const load = useCallback(async () => {
    setTags(await (await fetch("/api/tags")).json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    if (!res.ok) {
      toast.error("Failed to create tag");
      return;
    }
    setName("");
    toast.success("Tag created");
    load();
  }

  async function remove(id: string) {
    if (!isAdmin || !confirm("Delete this tag?")) return;
    const res = await fetch(`/api/tags?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete tag");
      return;
    }
    toast.success("Tag deleted");
    load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tags</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAdmin ? (
          <form className="flex flex-wrap items-end gap-2" onSubmit={create}>
            <Field label="Name" className="min-w-[160px] flex-1">
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Color">
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-16 p-1"
              />
            </Field>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        ) : null}
        <ItemList
          items={tags.map((t) => ({
            id: t.id,
            primary: t.name,
            badge: (
              <Badge
                style={{ backgroundColor: `${t.color}22`, color: t.color }}
              >
                {t.color}
              </Badge>
            ),
          }))}
          onDelete={isAdmin ? remove : undefined}
        />
      </CardContent>
    </Card>
  );
}

function StatusesSection({ isAdmin }: { isAdmin: boolean }) {
  const [items, setItems] = useState<Status[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#64748b");

  const load = useCallback(async () => {
    setItems(await (await fetch("/api/settings/customer-statuses")).json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    const res = await fetch("/api/settings/customer-statuses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    if (!res.ok) {
      toast.error("Failed to create status");
      return;
    }
    setName("");
    toast.success("Status created");
    load();
  }

  async function remove(id: string) {
    if (!isAdmin || !confirm("Delete this status?")) return;
    const res = await fetch(`/api/settings/customer-statuses?id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed to delete status");
      return;
    }
    toast.success("Status deleted");
    load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer statuses</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAdmin ? (
          <form className="flex flex-wrap items-end gap-2" onSubmit={create}>
            <Field label="Name" className="min-w-[160px] flex-1">
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Color">
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-16 p-1"
              />
            </Field>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        ) : null}
        <ItemList
          items={items.map((s) => ({
            id: s.id,
            primary: s.name,
            badge: (
              <Badge
                style={{ backgroundColor: `${s.color}22`, color: s.color }}
              >
                {s.name}
              </Badge>
            ),
          }))}
          onDelete={isAdmin ? remove : undefined}
        />
      </CardContent>
    </Card>
  );
}

function InteractionTypesSection({ isAdmin }: { isAdmin: boolean }) {
  const [items, setItems] = useState<InteractionType[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#64748b");

  const load = useCallback(async () => {
    setItems(await (await fetch("/api/settings/interaction-types")).json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    const res = await fetch("/api/settings/interaction-types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    if (!res.ok) {
      toast.error("Failed to create type");
      return;
    }
    setName("");
    toast.success("Interaction type created");
    load();
  }

  async function remove(id: string) {
    if (!isAdmin || !confirm("Delete this interaction type?")) return;
    const res = await fetch(`/api/settings/interaction-types?id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed to delete type");
      return;
    }
    toast.success("Type deleted");
    load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interaction types</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAdmin ? (
          <form className="flex flex-wrap items-end gap-2" onSubmit={create}>
            <Field label="Name" className="min-w-[160px] flex-1">
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Color">
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-16 p-1"
              />
            </Field>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        ) : null}
        <ItemList
          items={items.map((t) => ({
            id: t.id,
            primary: t.name,
            badge: (
              <Badge
                style={{ backgroundColor: `${t.color}22`, color: t.color }}
              >
                {t.name}
              </Badge>
            ),
          }))}
          onDelete={isAdmin ? remove : undefined}
        />
      </CardContent>
    </Card>
  );
}

function PipelineSection({ isAdmin }: { isAdmin: boolean }) {
  const [stages, setStages] = useState<Stage[]>([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#64748b");

  const load = useCallback(async () => {
    setStages(await (await fetch("/api/settings/pipeline-stages")).json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    const res = await fetch("/api/settings/pipeline-stages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, color }),
    });
    if (!res.ok) {
      toast.error("Failed to create stage");
      return;
    }
    setName("");
    toast.success("Stage created");
    load();
  }

  async function reorder(orderedIds: string[]) {
    if (!isAdmin) return;
    const res = await fetch("/api/settings/pipeline-stages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
    if (!res.ok) {
      toast.error("Failed to reorder stages");
      return;
    }
    setStages(await res.json());
  }

  function move(index: number, dir: -1 | 1) {
    const next = [...stages];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    setStages(next);
    reorder(next.map((s) => s.id));
  }

  async function remove(id: string) {
    if (!isAdmin || !confirm("Delete this stage?")) return;
    const res = await fetch(`/api/settings/pipeline-stages?id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "Failed to delete stage");
      return;
    }
    toast.success("Stage deleted");
    load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline stages</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAdmin ? (
          <form className="flex flex-wrap items-end gap-2" onSubmit={create}>
            <Field label="Name" className="min-w-[160px] flex-1">
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Color">
              <Input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-16 p-1"
              />
            </Field>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        ) : null}
        <div className="space-y-2">
          {stages.map((s, index) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-sm font-medium text-slate-900">
                  {s.name}
                </span>
                {s.isWon ? (
                  <Badge className="bg-teal-50 text-teal-700">Won</Badge>
                ) : null}
                {s.isLost ? (
                  <Badge className="bg-red-50 text-red-700">Lost</Badge>
                ) : null}
              </div>
              {isAdmin ? (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => move(index, 1)}
                    disabled={index === stages.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(s.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function CustomFieldsSection({ isAdmin }: { isAdmin: boolean }) {
  const [fields, setFields] = useState<CustomField[]>([]);
  const [label, setLabel] = useState("");
  const [entityType, setEntityType] = useState("CUSTOMER");
  const [fieldType, setFieldType] = useState("TEXT");
  const [options, setOptions] = useState("");

  const load = useCallback(async () => {
    setFields(await (await fetch("/api/settings/custom-fields")).json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    const res = await fetch("/api/settings/custom-fields", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label,
        entityType,
        fieldType,
        options:
          fieldType === "DROPDOWN" || fieldType === "MULTI_SELECT"
            ? options
                .split(",")
                .map((o) => o.trim())
                .filter(Boolean)
            : undefined,
      }),
    });
    if (!res.ok) {
      toast.error("Failed to create field");
      return;
    }
    setLabel("");
    setOptions("");
    toast.success("Custom field created");
    load();
  }

  async function remove(id: string) {
    if (!isAdmin || !confirm("Delete this custom field?")) return;
    const res = await fetch(`/api/settings/custom-fields?id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed to delete field");
      return;
    }
    toast.success("Field deleted");
    load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom fields</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAdmin ? (
          <form className="space-y-3" onSubmit={create}>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Label">
                <Input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  required
                />
              </Field>
              <Field label="Entity">
                <select
                  value={entityType}
                  onChange={(e) => setEntityType(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="COMPANY">Company</option>
                  <option value="OPPORTUNITY">Opportunity</option>
                </select>
              </Field>
              <Field label="Type">
                <select
                  value={fieldType}
                  onChange={(e) => setFieldType(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="TEXT">Text</option>
                  <option value="NUMBER">Number</option>
                  <option value="DATE">Date</option>
                  <option value="DROPDOWN">Dropdown</option>
                  <option value="MULTI_SELECT">Multi select</option>
                  <option value="CHECKBOX">Checkbox</option>
                  <option value="CURRENCY">Currency</option>
                  <option value="URL">URL</option>
                </select>
              </Field>
            </div>
            {fieldType === "DROPDOWN" || fieldType === "MULTI_SELECT" ? (
              <Field label="Options (comma-separated)">
                <Input
                  value={options}
                  onChange={(e) => setOptions(e.target.value)}
                  placeholder="Option A, Option B"
                />
              </Field>
            ) : null}
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Add field
            </Button>
          </form>
        ) : null}
        <ItemList
          items={fields.map((f) => ({
            id: f.id,
            primary: f.label,
            secondary: `${f.entityType} · ${f.fieldType} · ${f.key}`,
          }))}
          onDelete={isAdmin ? remove : undefined}
        />
      </CardContent>
    </Card>
  );
}

function UsersSection({ isAdmin }: { isAdmin: boolean }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("STAFF");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/settings/users");
    if (!res.ok) {
      setError("Unable to load users");
      setUsers([]);
      return;
    }
    setError(null);
    setUsers(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    const res = await fetch("/api/settings/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to create user");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setRole("STAFF");
    toast.success("User created");
    load();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? <p className="text-sm text-slate-500">{error}</p> : null}
        {isAdmin ? (
          <form className="space-y-3" onSubmit={create}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
              <Field label="Email">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Password">
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </Field>
              <Field label="Role">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="STAFF">Staff</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </Field>
            </div>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Invite user
            </Button>
          </form>
        ) : null}
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-medium text-slate-900">
                    {u.name}
                  </td>
                  <td className="px-3 py-2 text-slate-600">{u.email}</td>
                  <td className="px-3 py-2">
                    <Badge className="bg-slate-100 text-slate-700">{u.role}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className || ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
      Loading...
    </div>
  );
}

function ItemList({
  items,
  onDelete,
}: {
  items: {
    id: string;
    primary: string;
    secondary?: string;
    badge?: React.ReactNode;
  }[];
  onDelete?: (id: string) => void;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-500">No items yet.</p>;
  }
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2"
        >
          <div>
            <div className="text-sm font-medium text-slate-900">
              {item.primary}
            </div>
            {item.secondary ? (
              <div className="text-xs text-slate-500">{item.secondary}</div>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {item.badge}
            {onDelete ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => onDelete(item.id)}
              >
                <Trash2 className="h-4 w-4 text-red-600" />
              </Button>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
