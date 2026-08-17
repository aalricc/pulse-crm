import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, requireSession, jsonError } from "@/lib/rbac";
import {
  createInteractionType,
  deleteInteractionType,
  listInteractionTypes,
  updateInteractionType,
} from "@/services/settings";

export async function GET() {
  try {
    const session = await requireSession();
    return NextResponse.json(
      await listInteractionTypes(session.user.businessId)
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const body = z
      .object({
        name: z.string().min(1),
        color: z.string().optional(),
        icon: z.string().optional(),
        order: z.number().optional(),
      })
      .parse(await request.json());
    return NextResponse.json(
      await createInteractionType(session.user.businessId, body),
      { status: 201 }
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const body = z
      .object({
        id: z.string(),
        name: z.string().optional(),
        color: z.string().optional(),
        icon: z.string().optional(),
        order: z.number().optional(),
      })
      .parse(await request.json());
    const item = await updateInteractionType(
      session.user.businessId,
      body.id,
      body
    );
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
    const ok = await deleteInteractionType(session.user.businessId, id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
