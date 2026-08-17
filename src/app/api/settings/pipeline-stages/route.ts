import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, requireSession, jsonError } from "@/lib/rbac";
import {
  createPipelineStage,
  deletePipelineStage,
  listPipelineStages,
  reorderPipelineStages,
  updatePipelineStage,
} from "@/services/settings";

export async function GET() {
  try {
    const session = await requireSession();
    return NextResponse.json(
      await listPipelineStages(session.user.businessId)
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
        order: z.number().optional(),
        isWon: z.boolean().optional(),
        isLost: z.boolean().optional(),
      })
      .parse(await request.json());
    return NextResponse.json(
      await createPipelineStage(session.user.businessId, body),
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
    if (Array.isArray(body.orderedIds)) {
      const orderedIds = z.array(z.string()).parse(body.orderedIds);
      return NextResponse.json(
        await reorderPipelineStages(session.user.businessId, orderedIds)
      );
    }
    const parsed = z
      .object({
        id: z.string(),
        name: z.string().optional(),
        color: z.string().optional(),
        order: z.number().optional(),
        isWon: z.boolean().optional(),
        isLost: z.boolean().optional(),
      })
      .parse(body);
    const item = await updatePipelineStage(
      session.user.businessId,
      parsed.id,
      parsed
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
    const ok = await deletePipelineStage(session.user.businessId, id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
