import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const opportunityInputSchema = z.object({
  title: z.string().min(1),
  value: z.union([z.number(), z.string()]).optional().nullable(),
  currency: z.string().optional(),
  expectedCloseAt: z.string().datetime().optional().nullable().or(z.literal("")),
  stageId: z.string().min(1),
  customerId: z.string().optional().nullable(),
  companyId: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
  notes: z.string().optional(),
  customFields: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.array(z.string()), z.null()]))
    .optional(),
});

export type OpportunityInput = z.infer<typeof opportunityInputSchema>;

export async function listOpportunities(businessId: string, stageId?: string) {
  return prisma.opportunity.findMany({
    where: { businessId, ...(stageId ? { stageId } : {}) },
    include: {
      stage: true,
      customer: { select: { id: true, fullName: true } },
      company: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getPipeline(businessId: string) {
  const stages = await prisma.pipelineStage.findMany({
    where: { businessId },
    orderBy: { order: "asc" },
    include: {
      opportunities: {
        include: {
          customer: { select: { id: true, fullName: true } },
          company: { select: { id: true, name: true } },
          assignedTo: { select: { id: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });
  return stages;
}

async function upsertOppCustomFields(
  businessId: string,
  entityId: string,
  customFields?: OpportunityInput["customFields"]
) {
  if (!customFields) return;
  const definitions = await prisma.customFieldDefinition.findMany({
    where: { businessId, entityType: "OPPORTUNITY" },
  });
  const byId = new Map(definitions.map((d) => [d.id, d]));
  const byKey = new Map(definitions.map((d) => [d.key, d]));
  for (const [key, value] of Object.entries(customFields)) {
    const def = byId.get(key) || byKey.get(key);
    if (!def) continue;
    await prisma.customFieldValue.upsert({
      where: { definitionId_entityId: { definitionId: def.id, entityId } },
      create: {
        businessId,
        definitionId: def.id,
        entityId,
        value: value as Prisma.InputJsonValue,
      },
      update: { value: value as Prisma.InputJsonValue },
    });
  }
}

export async function createOpportunity(
  businessId: string,
  input: OpportunityInput
) {
  const { customFields, expectedCloseAt, value, ...rest } = input;
  const opp = await prisma.opportunity.create({
    data: {
      ...rest,
      businessId,
      value:
        value === null || value === undefined || value === ""
          ? null
          : Number(value),
      expectedCloseAt: expectedCloseAt ? new Date(expectedCloseAt) : null,
    },
    include: {
      stage: true,
      customer: { select: { id: true, fullName: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });
  await upsertOppCustomFields(businessId, opp.id, customFields);
  return opp;
}

export async function updateOpportunity(
  businessId: string,
  id: string,
  input: Partial<OpportunityInput>
) {
  const existing = await prisma.opportunity.findFirst({
    where: { id, businessId },
  });
  if (!existing) return null;

  const { customFields, expectedCloseAt, value, ...rest } = input;
  const opp = await prisma.opportunity.update({
    where: { id },
    data: {
      ...rest,
      value:
        value === undefined
          ? undefined
          : value === null || value === ""
            ? null
            : Number(value),
      expectedCloseAt:
        expectedCloseAt === undefined
          ? undefined
          : expectedCloseAt
            ? new Date(expectedCloseAt)
            : null,
    },
    include: {
      stage: true,
      customer: { select: { id: true, fullName: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });
  await upsertOppCustomFields(businessId, id, customFields);
  return opp;
}

export async function moveOpportunityStage(
  businessId: string,
  id: string,
  stageId: string
) {
  const existing = await prisma.opportunity.findFirst({
    where: { id, businessId },
  });
  if (!existing) return null;
  const stage = await prisma.pipelineStage.findFirst({
    where: { id: stageId, businessId },
  });
  if (!stage) throw new Error("Stage not found");
  return prisma.opportunity.update({
    where: { id },
    data: { stageId },
    include: {
      stage: true,
      customer: { select: { id: true, fullName: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });
}

export async function deleteOpportunity(businessId: string, id: string) {
  const existing = await prisma.opportunity.findFirst({
    where: { id, businessId },
  });
  if (!existing) return false;
  await prisma.opportunity.delete({ where: { id } });
  await prisma.customFieldValue.deleteMany({
    where: { businessId, entityId: id },
  });
  return true;
}
