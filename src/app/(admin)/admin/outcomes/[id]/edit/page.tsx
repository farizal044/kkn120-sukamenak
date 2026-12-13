import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OutcomeForm } from "@/components/admin/forms/outcome-form";
import { FormShell } from "@/components/admin/form-shell";
import { formatDate } from "@/lib/format";
import {
  getActivityOptions,
  getOutcomeById,
  getProgramOptions,
} from "@/server/queries/admin";

export const metadata: Metadata = { title: "Edit Hasil & Dampak" };
export const dynamic = "force-dynamic";

type EditOutcomePageProps = {
  params: { id: string };
};

export default async function EditOutcomePage({
  params,
}: EditOutcomePageProps) {
  const [outcome, programs, activities] = await Promise.all([
    getOutcomeById(params.id),
    getProgramOptions(),
    getActivityOptions(),
  ]);

  if (!outcome) notFound();

  return (
    <FormShell
      title="Edit Hasil & Dampak"
      description="Perubahan akan diperbarui pada halaman publik yang terkait."
      backHref="/admin/outcomes"
    >
      <OutcomeForm
        mode="edit"
        outcomeId={outcome.id}
        programOptions={programs.map((program) => ({
          id: program.id,
          label: program.name,
        }))}
        activityOptions={activities.map((activity) => ({
          id: activity.id,
          label: `${activity.title} — ${formatDate(activity.date)}`,
        }))}
        defaultValues={{
          title: outcome.title,
          description: outcome.description,
          verified: outcome.verified,
          programIds: outcome.programs.map((program) => program.id),
          activityIds: outcome.activities.map((activity) => activity.id),
          evidence: outcome.evidence.map((item) => ({
            label: item.label,
            type: item.type,
            url: item.url,
          })),
        }}
      />
    </FormShell>
  );
}
