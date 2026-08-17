import { NextResponse } from "next/server";
import { requireSession, jsonError } from "@/lib/rbac";
import {
  createCustomer,
  customerInputSchema,
  listCustomers,
} from "@/services/customers";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const customers = await listCustomers({
      businessId: session.user.businessId,
      q: searchParams.get("q") || undefined,
      statusId: searchParams.get("statusId") || undefined,
      tagId: searchParams.get("tagId") || undefined,
      companyId: searchParams.get("companyId") || undefined,
      sort: searchParams.get("sort") || undefined,
      order: (searchParams.get("order") as "asc" | "desc") || undefined,
    });
    return NextResponse.json(customers);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = await request.json();
    const input = customerInputSchema.parse(body);
    const customer = await createCustomer(session.user.businessId, input);
    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
