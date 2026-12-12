import type { Metadata } from "next";

import { ActivityForm } from "@/components/admin/forms/activity-form";
import { FormShell } from "@/components/admin/form-shell";
import { getProgramOptions } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Tambah Kegiatan" };
export const dynamic = "force-dynamic";

export default async function NewActivityPage() {
  const programs = await getProgramOptions();

  return (
    <FormShell
      title="Tambah Kegiatan"
      description="Catat kegiatan yang telah atau akan dilaksanakan."
      backHref="/admin/activities"
    >
      <ActivityForm
        mode="create"
        programOptions={programs.map((program) => ({
          id: program.id,
          label: program.name,
        }))}
      />
    </FormShell>
  );
}
