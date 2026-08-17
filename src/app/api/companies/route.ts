import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  companyInputSchema,
  createCompany,
  listCompanies,
} from "@/services/companies";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const companies = await listCompanies(
      session.user.businessId,
      searchParams.get("q") || undefined,
      searchParams.get("tagId") || undefined
    );
    return NextResponse.json(companies);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = await request.json();
    const input = companyInputSchema.parse(body);
    const company = await createCompany(session.user.businessId, input);
    return NextResponse.json(company, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
