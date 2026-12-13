import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { ProgramTable } from "@/components/admin/tables/program-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminTimelinePrograms } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Timeline" };
export const dynamic = "force-dynamic";

export default async function AdminTimelinePage() {
  const programs = await getAdminTimelinePrograms();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timeline"
        description="Kelola linimasa dari data Program Kerja. Tanggal dan status di sini selalu mengikuti data program; program tanpa tanggal rencana belum tampil di linimasa publik."
        action={
          <Button asChild>
            <Link href="/admin/timeline/new">
              <Plus aria-hidden="true" />
              Tambah Program
            </Link>
          </Button>
        }
      />
      <ProgramTable data={programs} managementPath="/admin/timeline" />
    </div>
  );
}
