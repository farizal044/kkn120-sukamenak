import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VillageStatisticForm } from "@/components/admin/village/forms/village-statistic-form";
import { FormShell } from "@/components/admin/form-shell";
import { toVillageStatisticFormValues } from "@/lib/village";
import { getVillageStatisticById } from "@/server/queries/village";

export const metadata: Metadata = { title: "Edit Statistik Desa" };
export const dynamic = "force-dynamic";

type EditVillageStatisticPageProps = {
  params: { id: string };
};

export default async function EditVillageStatisticPage({
  params,
}: EditVillageStatisticPageProps) {
  const statistic = await getVillageStatisticById(params.id);
  if (!statistic) notFound();

  return (
    <FormShell
      title="Edit Statistik Desa"
      description="Perubahan akan diperbarui pada halaman Profil Desa."
      backHref="/admin/village-profile/statistics"
    >
      <VillageStatisticForm
        mode="edit"
        statisticId={statistic.id}
        defaultValues={toVillageStatisticFormValues(statistic)}
      />
    </FormShell>
  );
}
