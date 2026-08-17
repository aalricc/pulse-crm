import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import { getDashboardData } from "@/services/dashboard";

export async function GET() {
  try {
    const session = await requireSession();
    const data = await getDashboardData(session.user.businessId);
    return NextResponse.json(data);
  } catch (error) {
    return jsonError(error);
  }
}
