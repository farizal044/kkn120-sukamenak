import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { ActivityTable } from "@/components/admin/tables/activity-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminActivities } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Kegiatan" };
export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage() {
  const activities = await getAdminActivities();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kegiatan"
        description="Kelola kegiatan yang tampil di halaman Kegiatan dan Timeline."
        action={
          <Button asChild>
            <Link href="/admin/activities/new">
              <Plus aria-hidden="true" />
              Tambah Kegiatan
            </Link>
          </Button>
        }
      />
      <ActivityTable data={activities} />
    </div>
  );
}
