import type { Metadata } from "next";

import { VillageSectionForm } from "@/components/admin/village/forms/village-section-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Narasi Profil" };
export const dynamic = "force-dynamic";

export default function NewVillageSectionPage() {
  return (
    <FormShell
      title="Tambah Narasi Profil"
      description="Narasi akan tampil berurutan pada halaman Profil Desa."
      backHref="/admin/village-profile/sections"
    >
      <VillageSectionForm mode="create" />
    </FormShell>
  );
}
