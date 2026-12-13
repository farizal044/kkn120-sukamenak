import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VillageMapPointForm } from "@/components/admin/village/forms/village-map-point-form";
import { FormShell } from "@/components/admin/form-shell";
import { toVillageMapPointFormValues } from "@/lib/village";
import {
  getVillageMapPointById,
  getVillageProfile,
} from "@/server/queries/village";

export const metadata: Metadata = { title: "Edit Titik Peta" };
export const dynamic = "force-dynamic";

type EditVillageMapPointPageProps = {
  params: { id: string };
};

export default async function EditVillageMapPointPage({
  params,
}: EditVillageMapPointPageProps) {
  const [point, profile] = await Promise.all([
    getVillageMapPointById(params.id),
    getVillageProfile(),
  ]);
  if (!point) notFound();

  return (
    <FormShell
      title="Edit Titik Peta"
      description="Perubahan koordinat dan informasi akan diperbarui pada peta publik."
      backHref="/admin/village-profile/map-points"
    >
      <VillageMapPointForm
        mode="edit"
        pointId={point.id}
        defaultValues={toVillageMapPointFormValues(point)}
        centerLatitude={profile?.latitude}
        centerLongitude={profile?.longitude}
        defaultZoom={profile?.defaultZoom}
      />
    </FormShell>
  );
}
