import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ActivityForm } from "@/components/admin/forms/activity-form";
import { FormShell } from "@/components/admin/form-shell";
import { toDateInputValue } from "@/lib/format";
import {
  getActivityById,
  getProgramOptions,
} from "@/server/queries/admin";

export const metadata: Metadata = { title: "Edit Kegiatan" };
export const dynamic = "force-dynamic";

type EditActivityPageProps = {
  params: { id: string };
};

export default async function EditActivityPage({
  params,
}: EditActivityPageProps) {
  const [activity, programs] = await Promise.all([
    getActivityById(params.id),
    getProgramOptions(),
  ]);

  if (!activity) notFound();

  return (
    <FormShell
      title="Edit Kegiatan"
      description="Perubahan akan langsung ditampilkan pada halaman publik terkait."
      backHref="/admin/activities"
    >
      <ActivityForm
        mode="edit"
        activityId={activity.id}
        programOptions={programs.map((program) => ({
          id: program.id,
          label: program.name,
        }))}
        defaultValues={{
          title: activity.title,
          date: toDateInputValue(activity.date),
          category: activity.category,
          description: activity.description,
          location: activity.location ?? "",
          socialMediaUrl: activity.socialMediaUrl ?? "",
          programIds: activity.programs.map((program) => program.id),
          coverUrl: activity.coverUrl ?? "",
          coverCloudinaryId: activity.coverCloudinaryId ?? "",
        }}
      />
    </FormShell>
  );
}
