import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";

/**
 * Guard halaman /admin/users. Middleware hanya memastikan login; halaman ini
 * wajib SUPER_ADMIN.
 */
export async function requireSuperAdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }
  return session;
}
