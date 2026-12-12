import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { MemberTable } from "@/components/admin/tables/member-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminMembers } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Tim" };
export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  const members = await getAdminMembers();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tim"
        description="Kelola anggota tim KKN. Hanya anggota berstatus tampil yang muncul di publik."
        action={
          <Button asChild>
            <Link href="/admin/members/new">
              <Plus aria-hidden="true" />
              Tambah Anggota
            </Link>
          </Button>
        }
      />
      <MemberTable data={members} />
    </div>
  );
}
