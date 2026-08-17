import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const customerInputSchema = z.object({
  fullName: z.string().min(1, "Name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  companyId: z.string().optional().nullable(),
  statusId: z.string().optional().nullable(),
  nextFollowUpAt: z.string().datetime().optional().nullable().or(z.literal("")),
  tagIds: z.array(z.string()).optional(),
  customFields: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.array(z.string()), z.null()]))
    .optional(),
});

export type CustomerInput = z.infer<typeof customerInputSchema>;

export type CustomerListParams = {
  businessId: string;
  q?: string;
  statusId?: string;
  tagId?: string;
  companyId?: string;
  sort?: string;
  order?: "asc" | "desc";
};

export async function listCustomers(params: CustomerListParams) {
  const {
    businessId,
    q,
    statusId,
    tagId,
    companyId,
    sort = "createdAt",
    order = "desc",
  } = params;

  const where: Prisma.CustomerWhereInput = {
    businessId,
    ...(statusId ? { statusId } : {}),
    ...(companyId ? { companyId } : {}),
    ...(tagId ? { tags: { some: { tagId } } } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
            { jobTitle: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const allowedSort = new Set([
    "fullName",
    "createdAt",
    "lastInteractionAt",
    "nextFollowUpAt",
    "email",
  ]);
  const sortField = allowedSort.has(sort) ? sort : "createdAt";

  return prisma.customer.findMany({
    where,
    include: {
      status: true,
      company: true,
      tags: { include: { tag: true } },
    },
    orderBy: { [sortField]: order },
  });
}

export async function getCustomer(businessId: string, id: string) {
  return prisma.customer.findFirst({
    where: { id, businessId },
    include: {
      status: true,
      company: true,
      tags: { include: { tag: true } },
      interactions: {
        include: { type: true, createdBy: { select: { id: true, name: true } } },
        orderBy: { occurredAt: "desc" },
      },
      tasks: {
        include: { assignedTo: { select: { id: true, name: true } } },
        orderBy: { dueAt: "asc" },
      },
      opportunities: {
        include: {
          stage: true,
          assignedTo: { select: { id: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });
}

async function upsertCustomFields(
  businessId: string,
  entityId: string,
  customFields?: CustomerInput["customFields"]
) {
  if (!customFields) return;
  const definitions = await prisma.customFieldDefinition.findMany({
    where: { businessId, entityType: "CUSTOMER" },
  });
  const byId = new Map(definitions.map((d) => [d.id, d]));
  const byKey = new Map(definitions.map((d) => [d.key, d]));

  for (const [key, value] of Object.entries(customFields)) {
    const def = byId.get(key) || byKey.get(key);
    if (!def) continue;
    await prisma.customFieldValue.upsert({
      where: {
        definitionId_entityId: { definitionId: def.id, entityId },
      },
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

export async function createCustomer(businessId: string, input: CustomerInput) {
  const { tagIds, customFields, nextFollowUpAt, email, ...rest } = input;
  const customer = await prisma.customer.create({
    data: {
      ...rest,
      businessId,
      email: email || null,
      nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt) : null,
      tags: tagIds?.length
        ? { create: tagIds.map((tagId) => ({ tagId })) }
        : undefined,
    },
    include: {
      status: true,
      company: true,
      tags: { include: { tag: true } },
    },
  });
  await upsertCustomFields(businessId, customer.id, customFields);
  return customer;
}

export async function updateCustomer(
  businessId: string,
  id: string,
  input: CustomerInput
) {
  const existing = await prisma.customer.findFirst({ where: { id, businessId } });
  if (!existing) return null;

  const { tagIds, customFields, nextFollowUpAt, email, ...rest } = input;

  const customer = await prisma.$transaction(async (tx) => {
    if (tagIds) {
      await tx.customerTag.deleteMany({ where: { customerId: id } });
      if (tagIds.length) {
        await tx.customerTag.createMany({
          data: tagIds.map((tagId) => ({ customerId: id, tagId })),
        });
      }
    }
    return tx.customer.update({
      where: { id },
      data: {
        ...rest,
        email: email || null,
        nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt) : null,
      },
      include: {
        status: true,
        company: true,
        tags: { include: { tag: true } },
      },
    });
  });

  await upsertCustomFields(businessId, id, customFields);
  return customer;
}

export async function deleteCustomer(businessId: string, id: string) {
  const existing = await prisma.customer.findFirst({ where: { id, businessId } });
  if (!existing) return false;
  await prisma.customer.delete({ where: { id } });
  await prisma.customFieldValue.deleteMany({
    where: { businessId, entityId: id },
  });
  return true;
}
