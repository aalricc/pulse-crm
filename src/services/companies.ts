import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const companyInputSchema = z.object({
  name: z.string().min(1),
  industry: z.string().optional(),
  website: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  notes: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  customFields: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.array(z.string()), z.null()]))
    .optional(),
});

export type CompanyInput = z.infer<typeof companyInputSchema>;

export async function listCompanies(businessId: string, q?: string, tagId?: string) {
  const where: Prisma.CompanyWhereInput = {
    businessId,
    ...(tagId ? { tags: { some: { tagId } } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { industry: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.company.findMany({
    where,
    include: {
      tags: { include: { tag: true } },
      _count: { select: { customers: true, opportunities: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getCompany(businessId: string, id: string) {
  return prisma.company.findFirst({
    where: { id, businessId },
    include: {
      tags: { include: { tag: true } },
      customers: {
        include: { status: true },
        orderBy: { fullName: "asc" },
      },
      interactions: {
        include: { type: true, customer: true, createdBy: true },
        orderBy: { occurredAt: "desc" },
        take: 20,
      },
      opportunities: {
        include: { stage: true, customer: true },
        orderBy: { updatedAt: "desc" },
      },
      tasks: {
        include: { assignedTo: true },
        orderBy: { dueAt: "asc" },
      },
    },
  });
}

async function upsertCompanyCustomFields(
  businessId: string,
  entityId: string,
  customFields?: CompanyInput["customFields"]
) {
  if (!customFields) return;
  const definitions = await prisma.customFieldDefinition.findMany({
    where: { businessId, entityType: "COMPANY" },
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

export async function createCompany(businessId: string, input: CompanyInput) {
  const { tagIds, customFields, email, ...rest } = input;
  const company = await prisma.company.create({
    data: {
      ...rest,
      businessId,
      email: email || null,
      tags: tagIds?.length
        ? { create: tagIds.map((tagId) => ({ tagId })) }
        : undefined,
    },
    include: { tags: { include: { tag: true } } },
  });
  await upsertCompanyCustomFields(businessId, company.id, customFields);
  return company;
}

export async function updateCompany(
  businessId: string,
  id: string,
  input: CompanyInput
) {
  const existing = await prisma.company.findFirst({ where: { id, businessId } });
  if (!existing) return null;
  const { tagIds, customFields, email, ...rest } = input;

  const company = await prisma.$transaction(async (tx) => {
    if (tagIds) {
      await tx.companyTag.deleteMany({ where: { companyId: id } });
      if (tagIds.length) {
        await tx.companyTag.createMany({
          data: tagIds.map((tagId) => ({ companyId: id, tagId })),
        });
      }
    }
    return tx.company.update({
      where: { id },
      data: { ...rest, email: email || null },
      include: { tags: { include: { tag: true } } },
    });
  });
  await upsertCompanyCustomFields(businessId, id, customFields);
  return company;
}

export async function deleteCompany(businessId: string, id: string) {
  const existing = await prisma.company.findFirst({ where: { id, businessId } });
  if (!existing) return false;
  await prisma.company.delete({ where: { id } });
  await prisma.customFieldValue.deleteMany({ where: { businessId, entityId: id } });
  return true;
}
