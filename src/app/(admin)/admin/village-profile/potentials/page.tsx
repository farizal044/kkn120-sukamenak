import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { VillagePotentialTable } from "@/components/admin/village/tables/village-potential-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminVillagePotentials } from "@/server/queries/village";

export const metadata: Metadata = { title: "Potensi Desa" };
export const dynamic = "force-dynamic";

export default async function AdminVillagePotentialsPage() {
  const potentials = await getAdminVillagePotentials();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Potensi Desa"
        description="Kelola potensi pertanian, perkebunan, UMKM, dan sektor lain beserta komoditasnya."
        action={
          <Button asChild>
            <Link href="/admin/village-profile/potentials/new">
              <Plus aria-hidden="true" />
              Tambah Potensi
            </Link>
          </Button>
        }
      />
      <VillagePotentialTable data={potentials} />
    </div>
  );
}
