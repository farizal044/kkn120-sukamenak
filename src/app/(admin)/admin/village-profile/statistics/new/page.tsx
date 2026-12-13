import type { Metadata } from "next";

import { VillageStatisticForm } from "@/components/admin/village/forms/village-statistic-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Statistik Desa" };
export const dynamic = "force-dynamic";

export default function NewVillageStatisticPage() {
  return (
    <FormShell
      title="Tambah Statistik Desa"
      description="Statistik akan tampil pada bagian data ringkas di halaman Profil Desa."
      backHref="/admin/village-profile/statistics"
    >
      <VillageStatisticForm mode="create" />
    </FormShell>
  );
}
