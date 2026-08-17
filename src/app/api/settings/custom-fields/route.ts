import { NextResponse } from "next/server";
import { requireRole, requireSession, jsonError } from "@/lib/rbac";
import {
  createCustomField,
  customFieldSchema,
  deleteCustomField,
  listCustomFields,
  updateCustomField,
} from "@/services/settings";
import type { EntityType } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const entityType = new URL(request.url).searchParams.get(
      "entityType"
    ) as EntityType | null;
    return NextResponse.json(
      await listCustomFields(
        session.user.businessId,
        entityType || undefined
      )
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const input = customFieldSchema.parse(await request.json());
    return NextResponse.json(
      await createCustomField(session.user.businessId, input),
      { status: 201 }
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const body = await request.json();
    const id = body.id as string;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const input = customFieldSchema.partial().parse(body);
    const item = await updateCustomField(session.user.businessId, id, input);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const ok = await deleteCustomField(session.user.businessId, id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
