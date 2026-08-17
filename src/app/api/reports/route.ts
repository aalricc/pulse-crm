import { NextResponse } from "next/server";
import { requireSession, jsonError, canManageAllRecords } from "@/lib/rbac";
import { getReportsData } from "@/services/dashboard";

export async function GET() {
  try {
    const session = await requireSession();
    if (!canManageAllRecords(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const data = await getReportsData(session.user.businessId);
    return NextResponse.json(data);
  } catch (error) {
    return jsonError(error);
  }
}
