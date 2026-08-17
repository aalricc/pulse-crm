"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CheckSquare, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Task = {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  priority: string;
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  assignedTo: { id: string; name: string } | null;
  customer: { id: string; fullName: string } | null;
  company: { id: string; name: string } | null;
};

function toIsoDate(value: string) {
  if (!value) return null;
  return new Date(value.includes("T") ? value : `${value}T12:00:00.000Z`).toISOString();
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [customers, setCustomers] = useState<{ id: string; fullName: string }[]>(
    []
  );
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("all", "true");
    if (status !== "all") params.set("status", status);
    const [taskRes, custRes] = await Promise.all([
      fetch(`/api/tasks?${params}`),
      fetch("/api/customers"),
    ]);
    setTasks(await taskRes.json());
    setCustomers(await custRes.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function updateStatus(id: string, next: Task["status"]) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      toast.error("Failed to update task");
      return;
    }
    toast.success(next === "COMPLETED" ? "Task completed" : "Task updated");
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
        customerId: String(form.get("customerId") || "") || null,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to create task");
      return;
    }
    toast.success("Task created");
    setOpen(false);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Tasks"
        description={`${tasks.length} task${tasks.length === 1 ? "" : "s"}`}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Add task
          </Button>
        }
      />

      <div className="mb-4 max-w-xs">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="TODO">To do</SelectItem>
            <SelectItem value="IN_PROGRESS">In progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading tasks...
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks"
          description="Create a follow-up to stay on top of your pipeline."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Add task
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => {
            const overdue =
              !!task.dueAt &&
              new Date(task.dueAt) < new Date() &&
              task.status !== "COMPLETED";
            return (
              <div
                key={task.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900">{task.title}</span>
                    <Badge className="bg-slate-100 text-slate-700">
                      {task.status.replace("_", " ")}
                    </Badge>
                    <Badge className="bg-teal-50 text-teal-800">
                      {task.priority}
                    </Badge>
                    {task.dueAt ? (
                      <Badge
                        className={
                          overdue
                            ? "bg-red-50 text-red-700"
                            : "bg-slate-100 text-slate-700"
                        }
                      >
                        {overdue ? "Overdue · " : ""}
                        {format(new Date(task.dueAt), "MMM d, yyyy")}
                      </Badge>
                    ) : null}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">
                    {task.customer ? (
                      <Link
                        href={`/customers/${task.customer.id}`}
                        className="hover:text-teal-700 hover:underline"
                      >
                        {task.customer.fullName}
                      </Link>
                    ) : (
                      "No customer"
                    )}
                    {task.assignedTo ? ` · ${task.assignedTo.name}` : ""}
                    {task.description ? ` · ${task.description}` : ""}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
                    value={task.status}
                    onChange={(e) =>
                      updateStatus(task.id, e.target.value as Task["status"])
                    }
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                  {task.status !== "COMPLETED" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(task.id, "COMPLETED")}
                    >
                      Complete
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New task</DialogTitle>
            <DialogDescription>Schedule a follow-up or reminder.</DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={createTask}>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" />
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
            <div className="space-y-2">
              <Label>Customer</Label>
              <select
                name="customerId"
                defaultValue=""
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">None</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>
                {saving ? "Saving..." : "Create task"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
