import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Prisma, TaskPriority, TaskStatus } from "@prisma/client";

export const interactionInputSchema = z.object({
  customerId: z.string().min(1),
  companyId: z.string().optional().nullable(),
  typeId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  outcome: z.string().optional(),
  attachmentUrl: z.string().optional(),
  occurredAt: z.string().datetime().optional(),
});

export type InteractionInput = z.infer<typeof interactionInputSchema>;

export async function listInteractions(
  businessId: string,
  opts: { q?: string; customerId?: string; typeId?: string } = {}
) {
  const where: Prisma.InteractionWhereInput = {
    businessId,
    ...(opts.customerId ? { customerId: opts.customerId } : {}),
    ...(opts.typeId ? { typeId: opts.typeId } : {}),
    ...(opts.q
      ? {
          OR: [
            { title: { contains: opts.q, mode: "insensitive" } },
            { description: { contains: opts.q, mode: "insensitive" } },
            { customer: { fullName: { contains: opts.q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  return prisma.interaction.findMany({
    where,
    include: {
      type: true,
      customer: { select: { id: true, fullName: true } },
      company: { select: { id: true, name: true } },
      createdBy: { select: { id: true, name: true } },
    },
    orderBy: { occurredAt: "desc" },
    take: 100,
  });
}

export async function createInteraction(
  businessId: string,
  createdById: string,
  input: InteractionInput
) {
  const customer = await prisma.customer.findFirst({
    where: { id: input.customerId, businessId },
  });
  if (!customer) throw new Error("Customer not found");

  const interaction = await prisma.interaction.create({
    data: {
      businessId,
      createdById,
      customerId: input.customerId,
      companyId: input.companyId || customer.companyId,
      typeId: input.typeId,
      title: input.title,
      description: input.description,
      outcome: input.outcome,
      attachmentUrl: input.attachmentUrl,
      occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date(),
    },
    include: {
      type: true,
      customer: true,
      createdBy: { select: { id: true, name: true } },
    },
  });

  await prisma.customer.update({
    where: { id: input.customerId },
    data: { lastInteractionAt: interaction.occurredAt },
  });

  return interaction;
}

export async function deleteInteraction(businessId: string, id: string) {
  const existing = await prisma.interaction.findFirst({
    where: { id, businessId },
  });
  if (!existing) return false;
  await prisma.interaction.delete({ where: { id } });
  return true;
}

export const taskInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  dueAt: z.string().datetime().optional().nullable().or(z.literal("")),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED"]).optional(),
  assignedToId: z.string().optional().nullable(),
  customerId: z.string().optional().nullable(),
  companyId: z.string().optional().nullable(),
  opportunityId: z.string().optional().nullable(),
});

export type TaskInput = z.infer<typeof taskInputSchema>;

export async function listTasks(
  businessId: string,
  opts: {
    status?: TaskStatus;
    assignedToId?: string;
    customerId?: string;
    overdue?: boolean;
  } = {}
) {
  const now = new Date();
  const where: Prisma.TaskWhereInput = {
    businessId,
    ...(opts.status ? { status: opts.status } : {}),
    ...(opts.assignedToId ? { assignedToId: opts.assignedToId } : {}),
    ...(opts.customerId ? { customerId: opts.customerId } : {}),
    ...(opts.overdue
      ? {
          dueAt: { lt: now },
          status: { not: "COMPLETED" },
        }
      : {}),
  };

  return prisma.task.findMany({
    where,
    include: {
      assignedTo: { select: { id: true, name: true } },
      customer: { select: { id: true, fullName: true } },
      company: { select: { id: true, name: true } },
      opportunity: { select: { id: true, title: true } },
    },
    orderBy: [{ status: "asc" }, { dueAt: "asc" }],
  });
}

export async function createTask(businessId: string, input: TaskInput) {
  return prisma.task.create({
    data: {
      businessId,
      title: input.title,
      description: input.description,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      priority: (input.priority as TaskPriority) || "MEDIUM",
      status: (input.status as TaskStatus) || "TODO",
      assignedToId: input.assignedToId || null,
      customerId: input.customerId || null,
      companyId: input.companyId || null,
      opportunityId: input.opportunityId || null,
    },
    include: {
      assignedTo: { select: { id: true, name: true } },
      customer: { select: { id: true, fullName: true } },
    },
  });
}

export async function updateTask(
  businessId: string,
  id: string,
  input: Partial<TaskInput>
) {
  const existing = await prisma.task.findFirst({ where: { id, businessId } });
  if (!existing) return null;

  const status = input.status as TaskStatus | undefined;
  return prisma.task.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description,
      dueAt:
        input.dueAt === undefined
          ? undefined
          : input.dueAt
            ? new Date(input.dueAt)
            : null,
      priority: input.priority as TaskPriority | undefined,
      status,
      assignedToId: input.assignedToId,
      customerId: input.customerId,
      companyId: input.companyId,
      opportunityId: input.opportunityId,
      completedAt:
        status === "COMPLETED"
          ? new Date()
          : status
            ? null
            : undefined,
    },
    include: {
      assignedTo: { select: { id: true, name: true } },
      customer: { select: { id: true, fullName: true } },
    },
  });
}

export async function deleteTask(businessId: string, id: string) {
  const existing = await prisma.task.findFirst({ where: { id, businessId } });
  if (!existing) return false;
  await prisma.task.delete({ where: { id } });
  return true;
}
