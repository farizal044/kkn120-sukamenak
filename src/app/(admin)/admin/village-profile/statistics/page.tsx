import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { VillageStatisticTable } from "@/components/admin/village/tables/village-statistic-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminVillageStatistics } from "@/server/queries/village";

export const metadata: Metadata = { title: "Statistik Desa" };
export const dynamic = "force-dynamic";

export default async function AdminVillageStatisticsPage() {
  const statistics = await getAdminVillageStatistics();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistik Desa"
        description="Kelola angka ringkas desa seperti luas wilayah, penduduk, dan sarana."
        action={
          <Button asChild>
            <Link href="/admin/village-profile/statistics/new">
              <Plus aria-hidden="true" />
              Tambah Statistik
            </Link>
          </Button>
        }
      />
      <VillageStatisticTable data={statistics} />
    </div>
  );
}
