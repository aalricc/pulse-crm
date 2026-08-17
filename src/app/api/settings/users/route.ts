import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, jsonError } from "@/lib/rbac";
import { listUsers } from "@/services/settings";

export async function GET() {
  try {
    const session = await requireRole(["ADMIN", "MANAGER"]);
    return NextResponse.json(await listUsers(session.user.businessId));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireRole(["ADMIN"]);
    const body = z
      .object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["ADMIN", "MANAGER", "STAFF"]),
      })
      .parse(await request.json());

    const email = body.email.toLowerCase();
    const exists = await prisma.user.findFirst({
      where: { businessId: session.user.businessId, email },
    });
    if (exists) {
      return NextResponse.json(
        { error: "User already exists in this business" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await prisma.user.create({
      data: {
        businessId: session.user.businessId,
        name: body.name,
        email,
        passwordHash,
        role: body.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
