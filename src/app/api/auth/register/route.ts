import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { seedBusinessDefaults } from "@/lib/business-defaults";

const registerSchema = z.object({
  businessName: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);
    const email = data.email.toLowerCase();

    const existing = await prisma.user.findFirst({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const result = await prisma.$transaction(async (tx) => {
      const business = await tx.business.create({
        data: { name: data.businessName },
      });
      const user = await tx.user.create({
        data: {
          businessId: business.id,
          name: data.name,
          email,
          passwordHash,
          role: "ADMIN",
        },
      });
      return { business, user };
    });

    await seedBusinessDefaults(result.business.id);

    return NextResponse.json({
      id: result.user.id,
      email: result.user.email,
      businessId: result.business.id,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
