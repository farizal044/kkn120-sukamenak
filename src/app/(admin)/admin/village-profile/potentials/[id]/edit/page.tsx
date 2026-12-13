import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VillagePotentialForm } from "@/components/admin/village/forms/village-potential-form";
import { FormShell } from "@/components/admin/form-shell";
import { toVillagePotentialFormValues } from "@/lib/village";
import { getVillagePotentialById } from "@/server/queries/village";

export const metadata: Metadata = { title: "Edit Potensi Desa" };
export const dynamic = "force-dynamic";

type EditVillagePotentialPageProps = {
  params: { id: string };
};

export default async function EditVillagePotentialPage({
  params,
}: EditVillagePotentialPageProps) {
  const potential = await getVillagePotentialById(params.id);
  if (!potential) notFound();

  return (
    <FormShell
      title="Edit Potensi Desa"
      description="Perubahan akan diperbarui pada halaman Profil Desa."
      backHref="/admin/village-profile/potentials"
    >
      <VillagePotentialForm
        mode="edit"
        potentialId={potential.id}
        defaultValues={toVillagePotentialFormValues(potential)}
      />
    </FormShell>
  );
}
