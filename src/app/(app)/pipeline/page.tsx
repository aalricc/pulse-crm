"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Briefcase, Plus } from "lucide-react";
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
import { formatCurrency } from "@/lib/utils";

type Opportunity = {
  id: string;
  title: string;
  value: string | number | null;
  stageId: string;
  customer: { id: string; fullName: string } | null;
  company: { id: string; name: string } | null;
  assignedTo: { id: string; name: string } | null;
};

type Stage = {
  id: string;
  name: string;
  color: string;
  order: number;
  isWon: boolean;
  isLost: boolean;
  opportunities: Opportunity[];
};

type Customer = { id: string; fullName: string };

export default function PipelinePage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/opportunities?pipeline=true");
    setStages(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const allOpps = stages.flatMap((s) =>
    s.opportunities.map((o) => ({ ...o, stageId: s.id }))
  );
  const activeOpp = allOpps.find((o) => o.id === activeId) || null;

  async function moveStage(opportunityId: string, stageId: string) {
    const res = await fetch(`/api/opportunities/${opportunityId}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageId }),
    });
    if (!res.ok) {
      toast.error("Failed to move opportunity");
      return;
    }
    await load();
  }

  function onDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  async function onDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const opportunityId = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;
    if (!overId) return;

    const targetStage =
      stages.find((s) => s.id === overId) ||
      stages.find((s) => s.opportunities.some((o) => o.id === overId));
    if (!targetStage) return;

    const current = stages.find((s) =>
      s.opportunities.some((o) => o.id === opportunityId)
    );
    if (!current || current.id === targetStage.id) return;

    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id === current.id) {
          return {
            ...stage,
            opportunities: stage.opportunities.filter(
              (o) => o.id !== opportunityId
            ),
          };
        }
        if (stage.id === targetStage.id) {
          const opp = current.opportunities.find((o) => o.id === opportunityId);
          if (!opp) return stage;
          return {
            ...stage,
            opportunities: [{ ...opp, stageId: stage.id }, ...stage.opportunities],
          };
        }
        return stage;
      })
    );

    await moveStage(opportunityId, targetStage.id);
  }

  async function openCreate() {
    const [custRes] = await Promise.all([fetch("/api/customers")]);
    setCustomers(await custRes.json());
    setOpen(true);
  }

  async function createOpportunity(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const valueRaw = String(form.get("value") || "");
    const res = await fetch("/api/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: String(form.get("title")),
        stageId: String(form.get("stageId")),
        customerId: String(form.get("customerId") || "") || null,
        value: valueRaw ? Number(valueRaw) : null,
        notes: String(form.get("notes") || ""),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to create opportunity");
      return;
    }
    toast.success("Opportunity created");
    setOpen(false);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Pipeline"
        description="Drag deals between stages"
        actions={
          <Button onClick={openCreate} disabled={stages.length === 0}>
            <Plus className="h-4 w-4" />
            Add opportunity
          </Button>
        }
      />

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading pipeline...
        </div>
      ) : stages.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No pipeline stages"
          description="Add stages in Settings to start tracking opportunities."
        />
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {stages.map((stage) => (
              <StageColumn
                key={stage.id}
                stage={stage}
                stages={stages}
                onMove={moveStage}
              />
            ))}
          </div>
          <DragOverlay>
            {activeOpp ? <OppCard opp={activeOpp} dragging /> : null}
          </DragOverlay>
        </DndContext>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New opportunity</DialogTitle>
            <DialogDescription>
              Add a deal to your sales pipeline.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={createOpportunity}>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Stage</Label>
                <select
                  name="stageId"
                  required
                  defaultValue={stages[0]?.id || ""}
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  {stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Value</Label>
                <Input id="value" name="value" type="number" min="0" step="1" />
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
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving}>
                {saving ? "Saving..." : "Create opportunity"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StageColumn({
  stage,
  stages,
  onMove,
}: {
  stage: Stage;
  stages: Stage[];
  onMove: (opportunityId: string, stageId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  const total = stage.opportunities.reduce(
    (sum, o) => sum + (o.value ? Number(o.value) : 0),
    0
  );

  return (
    <div
      ref={setNodeRef}
      className={`w-72 shrink-0 rounded-xl border bg-slate-50/80 ${
        isOver ? "border-teal-400 ring-2 ring-teal-200" : "border-slate-200"
      }`}
    >
      <div className="border-b border-slate-200 px-3 py-3">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: stage.color }}
          />
          <span className="text-sm font-semibold text-slate-900">{stage.name}</span>
          <Badge className="ml-auto bg-white text-slate-600">
            {stage.opportunities.length}
          </Badge>
        </div>
        <div className="mt-1 text-xs text-slate-500">{formatCurrency(total)}</div>
      </div>
      <div className="min-h-[120px] space-y-2 p-2">
        {stage.opportunities.map((opp) => (
          <DraggableCard
            key={opp.id}
            opp={{ ...opp, stageId: stage.id }}
            stages={stages}
            onMove={onMove}
          />
        ))}
        {stage.opportunities.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-slate-400">
            Drop deals here
          </p>
        ) : null}
      </div>
    </div>
  );
}

function DraggableCard({
  opp,
  onMove,
  stages,
}: {
  opp: Opportunity;
  onMove: (opportunityId: string, stageId: string) => void;
  stages: Stage[];
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: opp.id });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-40" : undefined}
    >
      <div {...listeners} {...attributes}>
        <OppCard opp={opp} />
      </div>
      <select
        className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
        value={opp.stageId}
        onPointerDown={(e) => e.stopPropagation()}
        onChange={(e) => onMove(opp.id, e.target.value)}
      >
        {stages.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function OppCard({
  opp,
  dragging,
}: {
  opp: Opportunity;
  dragging?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${
        dragging ? "shadow-lg ring-2 ring-teal-200" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      <div className="text-sm font-medium text-slate-900">{opp.title}</div>
      <div className="mt-1 text-sm font-semibold text-teal-700">
        {formatCurrency(opp.value)}
      </div>
      <div className="mt-1 text-xs text-slate-500">
        {opp.customer?.fullName || opp.company?.name || "No customer"}
      </div>
    </div>
  );
}
