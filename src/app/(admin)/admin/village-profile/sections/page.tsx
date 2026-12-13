import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { VillageSectionTable } from "@/components/admin/village/tables/village-section-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminVillageSections } from "@/server/queries/village";

export const metadata: Metadata = { title: "Narasi Profil Desa" };
export const dynamic = "force-dynamic";

export default async function AdminVillageSectionsPage() {
  const sections = await getAdminVillageSections();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Narasi Profil Desa"
        description="Susun narasi profil desa seperti sejarah, wilayah, dan potensi umum."
        action={
          <Button asChild>
            <Link href="/admin/village-profile/sections/new">
              <Plus aria-hidden="true" />
              Tambah Narasi
            </Link>
          </Button>
        }
      />
      <VillageSectionTable data={sections} />
    </div>
  );
}
