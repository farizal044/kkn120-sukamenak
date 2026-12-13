import type { Metadata } from "next";

import { VillageMapPointForm } from "@/components/admin/village/forms/village-map-point-form";
import { FormShell } from "@/components/admin/form-shell";
import { getVillageProfile } from "@/server/queries/village";

export const metadata: Metadata = { title: "Tambah Titik Peta" };
export const dynamic = "force-dynamic";

export default async function NewVillageMapPointPage() {
  const profile = await getVillageProfile();

  return (
    <FormShell
      title="Tambah Titik Peta"
      description="Klik peta untuk memilih koordinat lokasi, lalu lengkapi informasinya."
      backHref="/admin/village-profile/map-points"
    >
      <VillageMapPointForm
        mode="create"
        centerLatitude={profile?.latitude}
        centerLongitude={profile?.longitude}
        defaultZoom={profile?.defaultZoom}
      />
    </FormShell>
  );
}
