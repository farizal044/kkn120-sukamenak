import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { UserForm } from "@/components/admin/forms/user-form";
import { FormShell } from "@/components/admin/form-shell";
import { requireSuperAdminPage } from "@/server/page-guards";
import { getUserById } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Edit User" };
export const dynamic = "force-dynamic";

type EditUserPageProps = {
  params: { id: string };
};

export default async function EditUserPage({ params }: EditUserPageProps) {
  await requireSuperAdminPage();
  const user = await getUserById(params.id);
  if (!user) notFound();

  return (
    <FormShell
      title="Edit User"
      description="Kosongkan password bila tidak ingin mengubahnya."
      backHref="/admin/users"
    >
      <UserForm
        mode="edit"
        userId={user.id}
        defaultValues={{
          name: user.name ?? "",
          email: user.email,
          password: "",
          role: user.role,
        }}
      />
    </FormShell>
  );
}
