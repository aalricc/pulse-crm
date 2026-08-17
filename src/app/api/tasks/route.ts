import { NextResponse } from "next/server";
import { requireSession, jsonError, canManageAllRecords } from "@/lib/rbac";
import {
  createTask,
  listTasks,
  taskInputSchema,
} from "@/services/interactions-tasks";
import type { TaskStatus } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const assignedToMe = searchParams.get("assignedToMe") === "true";
    const forceAll = searchParams.get("all") === "true";

    let assignedToId = searchParams.get("assignedToId") || undefined;
    if (
      !forceAll &&
      !canManageAllRecords(session.user.role) &&
      !assignedToId
    ) {
      assignedToId = session.user.id;
    }
    if (assignedToMe) assignedToId = session.user.id;

    const items = await listTasks(session.user.businessId, {
      status: (searchParams.get("status") as TaskStatus) || undefined,
      assignedToId,
      customerId: searchParams.get("customerId") || undefined,
      overdue: searchParams.get("overdue") === "true",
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
    const input = taskInputSchema.parse(body);
    if (!input.assignedToId) input.assignedToId = session.user.id;
    const item = await createTask(session.user.businessId, input);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
