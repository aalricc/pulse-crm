import { auth } from "@/lib/auth";
import type { Role } from "@prisma/client";
import { NextResponse } from "next/server";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id || !session.user.businessId) {
    throw new AuthError("Unauthorized", 401);
  }
  return session;
}

export async function requireRole(roles: Role[]) {
  const session = await requireSession();
  if (!roles.includes(session.user.role)) {
    throw new AuthError("Forbidden", 403);
  }
  return session;
}

export function jsonError(error: unknown) {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof Error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

export function canManageSettings(role: Role) {
  return role === "ADMIN";
}

export function canManageAllRecords(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function canManageUsers(role: Role) {
  return role === "ADMIN";
}
