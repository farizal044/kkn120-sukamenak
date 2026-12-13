import type { Metadata } from "next";

import { VillageFarmerGroupForm } from "@/components/admin/village/forms/village-farmer-group-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Kelompok Tani" };
export const dynamic = "force-dynamic";

export default function NewVillageFarmerGroupPage() {
  return (
    <FormShell
      title="Tambah Kelompok Tani"
      description="Kelompok tani yang ditampilkan akan muncul pada bagian potensi pertanian."
      backHref="/admin/village-profile/farmer-groups"
    >
      <VillageFarmerGroupForm mode="create" />
    </FormShell>
  );
}
