import { prisma } from "@/lib/prisma";

const DEFAULT_STATUSES = [
  { name: "Lead", color: "#3b82f6", order: 0 },
  { name: "Active", color: "#10b981", order: 1 },
  { name: "Inactive", color: "#94a3b8", order: 2 },
  { name: "Returning", color: "#8b5cf6", order: 3 },
  { name: "VIP", color: "#f59e0b", order: 4 },
];

const DEFAULT_INTERACTION_TYPES = [
  { name: "Call", icon: "phone", color: "#3b82f6", order: 0 },
  { name: "Email", icon: "mail", color: "#8b5cf6", order: 1 },
  { name: "Meeting", icon: "users", color: "#10b981", order: 2 },
  { name: "WhatsApp", icon: "message-circle", color: "#22c55e", order: 3 },
  { name: "SMS", icon: "smartphone", color: "#06b6d4", order: 4 },
  { name: "Note", icon: "sticky-note", color: "#f59e0b", order: 5 },
  { name: "Other", icon: "circle", color: "#64748b", order: 6 },
];

const DEFAULT_PIPELINE_STAGES = [
  { name: "New Lead", order: 0, color: "#3b82f6", isWon: false, isLost: false },
  { name: "Contacted", order: 1, color: "#06b6d4", isWon: false, isLost: false },
  { name: "Qualified", order: 2, color: "#8b5cf6", isWon: false, isLost: false },
  { name: "Proposal Sent", order: 3, color: "#f59e0b", isWon: false, isLost: false },
  { name: "Negotiation", order: 4, color: "#f97316", isWon: false, isLost: false },
  { name: "Won", order: 5, color: "#10b981", isWon: true, isLost: false },
  { name: "Lost", order: 6, color: "#ef4444", isWon: false, isLost: true },
];

const DEFAULT_TAGS = [
  { name: "High Value", color: "#f59e0b" },
  { name: "New Lead", color: "#3b82f6" },
  { name: "Returning Customer", color: "#8b5cf6" },
  { name: "Urgent", color: "#ef4444" },
  { name: "Follow Up", color: "#f97316" },
  { name: "VIP", color: "#10b981" },
];

export async function seedBusinessDefaults(businessId: string) {
  await prisma.$transaction([
    prisma.customerStatus.createMany({
      data: DEFAULT_STATUSES.map((s) => ({ ...s, businessId })),
    }),
    prisma.interactionType.createMany({
      data: DEFAULT_INTERACTION_TYPES.map((t) => ({ ...t, businessId })),
    }),
    prisma.pipelineStage.createMany({
      data: DEFAULT_PIPELINE_STAGES.map((s) => ({ ...s, businessId })),
    }),
    prisma.tag.createMany({
      data: DEFAULT_TAGS.map((t) => ({ ...t, businessId })),
    }),
  ]);
}
