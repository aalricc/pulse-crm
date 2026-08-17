import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  companyInputSchema,
  deleteCompany,
  getCompany,
  updateCompany,
} from "@/services/companies";
import { getCustomFieldValues } from "@/services/settings";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const company = await getCompany(session.user.businessId, id);
    if (!company) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const customFields = await getCustomFieldValues(
      session.user.businessId,
      id
    );
    return NextResponse.json({ ...company, customFieldValues: customFields });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();
    const input = companyInputSchema.parse(body);
    const company = await updateCompany(session.user.businessId, id, input);
    if (!company) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(company);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const ok = await deleteCompany(session.user.businessId, id);
    if (!ok) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
