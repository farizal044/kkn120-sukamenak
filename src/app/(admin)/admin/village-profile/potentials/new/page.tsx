import type { Metadata } from "next";

import { VillagePotentialForm } from "@/components/admin/village/forms/village-potential-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Potensi Desa" };
export const dynamic = "force-dynamic";

export default function NewVillagePotentialPage() {
  return (
    <FormShell
      title="Tambah Potensi Desa"
      description="Potensi yang ditampilkan akan muncul pada bagian potensi di halaman Profil Desa."
      backHref="/admin/village-profile/potentials"
    >
      <VillagePotentialForm mode="create" />
    </FormShell>
  );
}
