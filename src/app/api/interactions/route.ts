import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  createInteraction,
  interactionInputSchema,
  listInteractions,
} from "@/services/interactions-tasks";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const items = await listInteractions(session.user.businessId, {
      q: searchParams.get("q") || undefined,
      customerId: searchParams.get("customerId") || undefined,
      typeId: searchParams.get("typeId") || undefined,
    });
    return NextResponse.json(items);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = await request.json();
    const input = interactionInputSchema.parse(body);
    const item = await createInteraction(
      session.user.businessId,
      session.user.id,
      input
    );
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
