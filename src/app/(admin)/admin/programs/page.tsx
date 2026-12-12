import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { ProgramTable } from "@/components/admin/tables/program-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminPrograms } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Program Kerja" };
export const dynamic = "force-dynamic";

export default async function AdminProgramsPage() {
  const programs = await getAdminPrograms();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Program Kerja"
        description="Kelola program kerja yang tampil di halaman publik."
        action={
          <Button asChild>
            <Link href="/admin/programs/new">
              <Plus aria-hidden="true" />
              Tambah Program
            </Link>
          </Button>
        }
      />
      <ProgramTable data={programs} />
    </div>
  );
}
