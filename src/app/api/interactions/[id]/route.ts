import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import { deleteInteraction } from "@/services/interactions-tasks";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const ok = await deleteInteraction(session.user.businessId, id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
