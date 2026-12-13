import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { VillageSourceTable } from "@/components/admin/village/tables/village-source-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminVillageSources } from "@/server/queries/village";

export const metadata: Metadata = { title: "Sumber Data Desa" };
export const dynamic = "force-dynamic";

export default async function AdminVillageSourcesPage() {
  const sources = await getAdminVillageSources();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sumber Data Desa"
        description="Catat rujukan data agar informasi profil desa dapat diverifikasi."
        action={
          <Button asChild>
            <Link href="/admin/village-profile/sources/new">
              <Plus aria-hidden="true" />
              Tambah Sumber
            </Link>
          </Button>
        }
      />
      <VillageSourceTable data={sources} />
    </div>
  );
}
