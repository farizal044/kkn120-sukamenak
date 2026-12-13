import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VillageSectionForm } from "@/components/admin/village/forms/village-section-form";
import { FormShell } from "@/components/admin/form-shell";
import { toVillageSectionFormValues } from "@/lib/village";
import { getVillageSectionById } from "@/server/queries/village";

export const metadata: Metadata = { title: "Edit Narasi Profil" };
export const dynamic = "force-dynamic";

type EditVillageSectionPageProps = {
  params: { id: string };
};

export default async function EditVillageSectionPage({
  params,
}: EditVillageSectionPageProps) {
  const section = await getVillageSectionById(params.id);
  if (!section) notFound();

  return (
    <FormShell
      title="Edit Narasi Profil"
      description="Perubahan akan diperbarui pada halaman Profil Desa."
      backHref="/admin/village-profile/sections"
    >
      <VillageSectionForm
        mode="edit"
        sectionId={section.id}
        defaultValues={toVillageSectionFormValues(section)}
      />
    </FormShell>
  );
}
