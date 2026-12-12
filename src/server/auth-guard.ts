import "server-only";

import { auth } from "@/auth";
import type { Session } from "next-auth";

export async function requireAdmin(): Promise<Session> {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function requireSuperAdmin(): Promise<Session> {
  const session = await requireAdmin();
  if (session.user.role !== "SUPER_ADMIN") {
    throw new Error("Forbidden");
  }
  return session;
}
