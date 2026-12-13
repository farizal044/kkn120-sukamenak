import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VillageFarmerGroupForm } from "@/components/admin/village/forms/village-farmer-group-form";
import { FormShell } from "@/components/admin/form-shell";
import { toVillageFarmerGroupFormValues } from "@/lib/village";
import { getVillageFarmerGroupById } from "@/server/queries/village";

export const metadata: Metadata = { title: "Edit Kelompok Tani" };
export const dynamic = "force-dynamic";

type EditVillageFarmerGroupPageProps = {
  params: { id: string };
};

export default async function EditVillageFarmerGroupPage({
  params,
}: EditVillageFarmerGroupPageProps) {
  const group = await getVillageFarmerGroupById(params.id);
  if (!group) notFound();

  return (
    <FormShell
      title="Edit Kelompok Tani"
      description="Perubahan akan diperbarui pada halaman Profil Desa."
      backHref="/admin/village-profile/farmer-groups"
    >
      <VillageFarmerGroupForm
        mode="edit"
        groupId={group.id}
        defaultValues={toVillageFarmerGroupFormValues(group)}
      />
    </FormShell>
  );
}
