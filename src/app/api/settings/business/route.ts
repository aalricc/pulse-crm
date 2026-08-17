import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession, jsonError } from "@/lib/rbac";
import { listUsers, updateBusiness } from "@/services/settings";

export async function GET() {
  try {
    const session = await requireSession();
    const business = await prisma.business.findUnique({
      where: { id: session.user.businessId },
    });
    return NextResponse.json(business);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const body = z
      .object({
        name: z.string().optional(),
        logoUrl: z.string().nullable().optional(),
        email: z.string().nullable().optional(),
        phone: z.string().nullable().optional(),
        address: z.string().nullable().optional(),
        currency: z.string().optional(),
        timezone: z.string().optional(),
        dateFormat: z.string().optional(),
      })
      .parse(await request.json());
    return NextResponse.json(
      await updateBusiness(session.user.businessId, body)
    );
  } catch (error) {
    return jsonError(error);
  }
}
