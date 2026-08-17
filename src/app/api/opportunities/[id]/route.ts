import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  deleteOpportunity,
  opportunityInputSchema,
  updateOpportunity,
} from "@/services/opportunities";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();
    const input = opportunityInputSchema.partial().parse(body);
    const item = await updateOpportunity(session.user.businessId, id, input);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const ok = await deleteOpportunity(session.user.businessId, id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
