import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { VillageFarmerGroupTable } from "@/components/admin/village/tables/village-farmer-group-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminVillageFarmerGroups } from "@/server/queries/village";

export const metadata: Metadata = { title: "Kelompok Tani" };
export const dynamic = "force-dynamic";

export default async function AdminVillageFarmerGroupsPage() {
  const groups = await getAdminVillageFarmerGroups();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelompok Tani"
        description="Kelola kelompok tani desa, anggota, komoditas, dan lokasinya."
        action={
          <Button asChild>
            <Link href="/admin/village-profile/farmer-groups/new">
              <Plus aria-hidden="true" />
              Tambah Kelompok
            </Link>
          </Button>
        }
      />
      <VillageFarmerGroupTable data={groups} />
    </div>
  );
}
