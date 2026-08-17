import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession, jsonError } from "@/lib/rbac";
import { moveOpportunityStage } from "@/services/opportunities";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = z.object({ stageId: z.string().min(1) }).parse(await request.json());
    const item = await moveOpportunityStage(
      session.user.businessId,
      id,
      body.stageId
    );
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return jsonError(error);
  }
}
