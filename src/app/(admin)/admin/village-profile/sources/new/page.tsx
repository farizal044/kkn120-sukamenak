import type { Metadata } from "next";

import { VillageSourceForm } from "@/components/admin/village/forms/village-source-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Sumber Data" };
export const dynamic = "force-dynamic";

export default function NewVillageSourcePage() {
  return (
    <FormShell
      title="Tambah Sumber Data"
      description="Sumber akan tampil pada bagian catatan data di halaman Profil Desa."
      backHref="/admin/village-profile/sources"
    >
      <VillageSourceForm mode="create" />
    </FormShell>
  );
}
