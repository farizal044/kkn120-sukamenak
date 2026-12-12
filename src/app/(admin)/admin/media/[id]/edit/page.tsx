import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MediaForm } from "@/components/admin/forms/media-form";
import { FormShell } from "@/components/admin/form-shell";
import { formatDate } from "@/lib/format";
import {
  getActivityOptions,
  getMediaById,
  getProgramOptions,
} from "@/server/queries/admin";

export const metadata: Metadata = { title: "Edit Media" };
export const dynamic = "force-dynamic";

type EditMediaPageProps = {
  params: { id: string };
};

export default async function EditMediaPage({ params }: EditMediaPageProps) {
  const [media, programs, activities] = await Promise.all([
    getMediaById(params.id),
    getProgramOptions(),
    getActivityOptions(),
  ]);

  if (!media) notFound();

  return (
    <FormShell
      title="Edit Media"
      description="Perubahan status privasi langsung memengaruhi halaman publik."
      backHref="/admin/media"
    >
      <MediaForm
        mode="edit"
        mediaId={media.id}
        programOptions={programs.map((program) => ({
          id: program.id,
          label: program.name,
        }))}
        activityOptions={activities.map((activity) => ({
          id: activity.id,
          label: `${activity.title} (${formatDate(activity.date)})`,
        }))}
        defaultValues={{
          title: media.title,
          type: media.type === "video" ? "video" : "image",
          secureUrl: media.secureUrl,
          cloudinaryId: media.cloudinaryId ?? "",
          alt: media.alt,
          caption: media.caption ?? "",
          permissionStatus: media.permissionStatus,
          programIds: media.programs.map((program) => program.id),
          activityIds: media.activities.map((activity) => activity.id),
        }}
      />
    </FormShell>
  );
}
