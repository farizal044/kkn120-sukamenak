import type { Metadata } from "next";

import { MediaForm } from "@/components/admin/forms/media-form";
import { FormShell } from "@/components/admin/form-shell";
import { formatDate } from "@/lib/format";
import {
  getActivityOptions,
  getProgramOptions,
} from "@/server/queries/admin";

export const metadata: Metadata = { title: "Tambah Media" };
export const dynamic = "force-dynamic";

export default async function NewMediaPage() {
  const [programs, activities] = await Promise.all([
    getProgramOptions(),
    getActivityOptions(),
  ]);

  return (
    <FormShell
      title="Tambah Media"
      description="Unggah gambar atau video melalui signed upload Cloudinary."
      backHref="/admin/media"
    >
      <MediaForm
        mode="create"
        programOptions={programs.map((program) => ({
          id: program.id,
          label: program.name,
        }))}
        activityOptions={activities.map((activity) => ({
          id: activity.id,
          label: `${activity.title} (${formatDate(activity.date)})`,
        }))}
      />
    </FormShell>
  );
}
