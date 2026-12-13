import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { VillageMapPointTable } from "@/components/admin/village/tables/village-map-point-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminVillageMapPoints } from "@/server/queries/village";

export const metadata: Metadata = { title: "Titik Peta Desa" };
export const dynamic = "force-dynamic";

export default async function AdminVillageMapPointsPage() {
  const points = await getAdminVillageMapPoints();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Titik Peta Desa"
        description="Kelola lokasi penting desa yang tampil pada peta interaktif."
        action={
          <Button asChild>
            <Link href="/admin/village-profile/map-points/new">
              <Plus aria-hidden="true" />
              Tambah Titik
            </Link>
          </Button>
        }
      />
      <VillageMapPointTable data={points} />
    </div>
  );
}
