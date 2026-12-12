import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { UserTable } from "@/components/admin/tables/user-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { requireSuperAdminPage } from "@/server/page-guards";
import { getAdminUsers } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Users" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireSuperAdminPage();
  const users = await getAdminUsers();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Kelola akun admin. Halaman ini hanya dapat diakses Super Admin."
        action={
          <Button asChild>
            <Link href="/admin/users/new">
              <Plus aria-hidden="true" />
              Tambah User
            </Link>
          </Button>
        }
      />
      <UserTable data={users} />
    </div>
  );
}
