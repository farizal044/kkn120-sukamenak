import type { Metadata } from "next";

import { UserForm } from "@/components/admin/forms/user-form";
import { FormShell } from "@/components/admin/form-shell";
import { requireSuperAdminPage } from "@/server/page-guards";

export const metadata: Metadata = { title: "Tambah User" };
export const dynamic = "force-dynamic";

export default async function NewUserPage() {
  await requireSuperAdminPage();

  return (
    <FormShell
      title="Tambah User"
      description="Buat akun admin baru. Password disimpan sebagai hash bcrypt."
      backHref="/admin/users"
    >
      <UserForm mode="create" />
    </FormShell>
  );
}
