import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  createOpportunity,
  getPipeline,
  listOpportunities,
  opportunityInputSchema,
} from "@/services/opportunities";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    if (searchParams.get("pipeline") === "true") {
      const pipeline = await getPipeline(session.user.businessId);
      return NextResponse.json(pipeline);
    }
    const items = await listOpportunities(
      session.user.businessId,
      searchParams.get("stageId") || undefined
    );
    return NextResponse.json(items);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = await request.json();
    const input = opportunityInputSchema.parse(body);
    const item = await createOpportunity(session.user.businessId, input);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
