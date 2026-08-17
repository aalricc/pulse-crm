import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  customerInputSchema,
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/services/customers";
import { getCustomFieldValues } from "@/services/settings";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const customer = await getCustomer(session.user.businessId, id);
    if (!customer) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const customFields = await getCustomFieldValues(
      session.user.businessId,
      id
    );
    return NextResponse.json({ ...customer, customFieldValues: customFields });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();
    const input = customerInputSchema.parse(body);
    const customer = await updateCustomer(session.user.businessId, id, input);
    if (!customer) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(customer);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const ok = await deleteCustomer(session.user.businessId, id);
    if (!ok) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
