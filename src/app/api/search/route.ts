import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import { globalSearch } from "@/services/dashboard";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const q = new URL(request.url).searchParams.get("q") || "";
    const data = await globalSearch(session.user.businessId, q);
    return NextResponse.json(data);
  } catch (error) {
    return jsonError(error);
  }
}
