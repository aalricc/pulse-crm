import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugifyKey } from "@/lib/utils";
import type { CustomFieldType, EntityType, Prisma } from "@prisma/client";
import { Prisma as PrismaNS } from "@prisma/client";

export async function listTags(businessId: string) {
  return prisma.tag.findMany({
    where: { businessId },
    orderBy: { name: "asc" },
    include: {
      _count: { select: { customers: true, companies: true } },
    },
  });
}

export async function createTag(
  businessId: string,
  data: { name: string; color?: string }
) {
  return prisma.tag.create({
    data: {
      businessId,
      name: data.name,
      color: data.color || "#0d9488",
    },
  });
}

export async function updateTag(
  businessId: string,
  id: string,
  data: { name?: string; color?: string }
) {
  const existing = await prisma.tag.findFirst({ where: { id, businessId } });
  if (!existing) return null;
  return prisma.tag.update({ where: { id }, data });
}

export async function deleteTag(businessId: string, id: string) {
  const existing = await prisma.tag.findFirst({ where: { id, businessId } });
  if (!existing) return false;
  await prisma.tag.delete({ where: { id } });
  return true;
}

export async function listCustomFields(businessId: string, entityType?: EntityType) {
  return prisma.customFieldDefinition.findMany({
    where: { businessId, ...(entityType ? { entityType } : {}) },
    orderBy: [{ entityType: "asc" }, { order: "asc" }],
  });
}

export async function getCustomFieldValues(businessId: string, entityId: string) {
  return prisma.customFieldValue.findMany({
    where: { businessId, entityId },
    include: { definition: true },
  });
}

export const customFieldSchema = z.object({
  entityType: z.enum(["CUSTOMER", "COMPANY", "OPPORTUNITY"]),
  label: z.string().min(1),
  key: z.string().optional(),
  fieldType: z.enum([
    "TEXT",
    "NUMBER",
    "DATE",
    "DROPDOWN",
    "MULTI_SELECT",
    "CHECKBOX",
    "CURRENCY",
    "URL",
  ]),
  options: z.array(z.string()).optional(),
  required: z.boolean().optional(),
  order: z.number().optional(),
});

export async function createCustomField(
  businessId: string,
  input: z.infer<typeof customFieldSchema>
) {
  const key = input.key || slugifyKey(input.label);
  return prisma.customFieldDefinition.create({
    data: {
      businessId,
      entityType: input.entityType as EntityType,
      label: input.label,
      key,
      fieldType: input.fieldType as CustomFieldType,
      options: (input.options ?? PrismaNS.JsonNull) as Prisma.InputJsonValue,
      required: input.required ?? false,
      order: input.order ?? 0,
    },
  });
}

export async function updateCustomField(
  businessId: string,
  id: string,
  input: Partial<z.infer<typeof customFieldSchema>>
) {
  const existing = await prisma.customFieldDefinition.findFirst({
    where: { id, businessId },
  });
  if (!existing) return null;
  return prisma.customFieldDefinition.update({
    where: { id },
    data: {
      label: input.label,
      fieldType: input.fieldType as CustomFieldType | undefined,
      options: input.options,
      required: input.required,
      order: input.order,
    },
  });
}

export async function deleteCustomField(businessId: string, id: string) {
  const existing = await prisma.customFieldDefinition.findFirst({
    where: { id, businessId },
  });
  if (!existing) return false;
  await prisma.customFieldDefinition.delete({ where: { id } });
  return true;
}

export async function listStatuses(businessId: string) {
  return prisma.customerStatus.findMany({
    where: { businessId },
    orderBy: { order: "asc" },
  });
}

export async function createStatus(
  businessId: string,
  data: { name: string; color?: string; order?: number }
) {
  return prisma.customerStatus.create({
    data: {
      businessId,
      name: data.name,
      color: data.color || "#64748b",
      order: data.order ?? 0,
    },
  });
}

export async function updateStatus(
  businessId: string,
  id: string,
  data: { name?: string; color?: string; order?: number }
) {
  const existing = await prisma.customerStatus.findFirst({
    where: { id, businessId },
  });
  if (!existing) return null;
  return prisma.customerStatus.update({ where: { id }, data });
}

export async function deleteStatus(businessId: string, id: string) {
  const existing = await prisma.customerStatus.findFirst({
    where: { id, businessId },
  });
  if (!existing) return false;
  await prisma.customerStatus.delete({ where: { id } });
  return true;
}

export async function listInteractionTypes(businessId: string) {
  return prisma.interactionType.findMany({
    where: { businessId },
    orderBy: { order: "asc" },
  });
}

export async function createInteractionType(
  businessId: string,
  data: { name: string; color?: string; icon?: string; order?: number }
) {
  return prisma.interactionType.create({
    data: {
      businessId,
      name: data.name,
      color: data.color || "#64748b",
      icon: data.icon,
      order: data.order ?? 0,
    },
  });
}

export async function updateInteractionType(
  businessId: string,
  id: string,
  data: { name?: string; color?: string; icon?: string; order?: number }
) {
  const existing = await prisma.interactionType.findFirst({
    where: { id, businessId },
  });
  if (!existing) return null;
  return prisma.interactionType.update({ where: { id }, data });
}

export async function deleteInteractionType(businessId: string, id: string) {
  const existing = await prisma.interactionType.findFirst({
    where: { id, businessId },
  });
  if (!existing) return false;
  await prisma.interactionType.delete({ where: { id } });
  return true;
}

export async function listPipelineStages(businessId: string) {
  return prisma.pipelineStage.findMany({
    where: { businessId },
    orderBy: { order: "asc" },
  });
}

export async function createPipelineStage(
  businessId: string,
  data: {
    name: string;
    color?: string;
    order?: number;
    isWon?: boolean;
    isLost?: boolean;
  }
) {
  return prisma.pipelineStage.create({
    data: {
      businessId,
      name: data.name,
      color: data.color || "#64748b",
      order: data.order ?? 0,
      isWon: data.isWon ?? false,
      isLost: data.isLost ?? false,
    },
  });
}

export async function updatePipelineStage(
  businessId: string,
  id: string,
  data: {
    name?: string;
    color?: string;
    order?: number;
    isWon?: boolean;
    isLost?: boolean;
  }
) {
  const existing = await prisma.pipelineStage.findFirst({
    where: { id, businessId },
  });
  if (!existing) return null;
  return prisma.pipelineStage.update({ where: { id }, data });
}

export async function reorderPipelineStages(
  businessId: string,
  orderedIds: string[]
) {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.pipelineStage.updateMany({
        where: { id, businessId },
        data: { order: index },
      })
    )
  );
  return listPipelineStages(businessId);
}

export async function deletePipelineStage(businessId: string, id: string) {
  const existing = await prisma.pipelineStage.findFirst({
    where: { id, businessId },
    include: { _count: { select: { opportunities: true } } },
  });
  if (!existing) return false;
  if (existing._count.opportunities > 0) {
    throw new Error("Cannot delete a stage that has opportunities");
  }
  await prisma.pipelineStage.delete({ where: { id } });
  return true;
}

export async function updateBusiness(
  businessId: string,
  data: {
    name?: string;
    logoUrl?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    currency?: string;
    timezone?: string;
    dateFormat?: string;
  }
) {
  return prisma.business.update({ where: { id: businessId }, data });
}

export async function listUsers(businessId: string) {
  return prisma.user.findMany({
    where: { businessId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
}
