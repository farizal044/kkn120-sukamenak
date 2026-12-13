import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VillageSourceForm } from "@/components/admin/village/forms/village-source-form";
import { FormShell } from "@/components/admin/form-shell";
import { toVillageSourceFormValues } from "@/lib/village";
import { getVillageSourceById } from "@/server/queries/village";

export const metadata: Metadata = { title: "Edit Sumber Data" };
export const dynamic = "force-dynamic";

type EditVillageSourcePageProps = {
  params: { id: string };
};

export default async function EditVillageSourcePage({
  params,
}: EditVillageSourcePageProps) {
  const source = await getVillageSourceById(params.id);
  if (!source) notFound();

  return (
    <FormShell
      title="Edit Sumber Data"
      description="Perubahan akan diperbarui pada halaman Profil Desa."
      backHref="/admin/village-profile/sources"
    >
      <VillageSourceForm
        mode="edit"
        sourceId={source.id}
        defaultValues={toVillageSourceFormValues(source)}
      />
    </FormShell>
  );
}
