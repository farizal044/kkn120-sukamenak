import type { Metadata } from "next";

import { OutcomeForm } from "@/components/admin/forms/outcome-form";
import { FormShell } from "@/components/admin/form-shell";
import { formatDate } from "@/lib/format";
import {
  getActivityOptions,
  getProgramOptions,
} from "@/server/queries/admin";

export const metadata: Metadata = { title: "Tambah Hasil & Dampak" };
export const dynamic = "force-dynamic";

export default async function NewOutcomePage() {
  const [programs, activities] = await Promise.all([
    getProgramOptions(),
    getActivityOptions(),
  ]);

  return (
    <FormShell
      title="Tambah Hasil & Dampak"
      description="Catat hasil, kaitkan dengan program kerja atau kegiatan, dan verifikasi sebelum dipublikasikan."
      backHref="/admin/outcomes"
    >
      <OutcomeForm
        mode="create"
        programOptions={programs.map((program) => ({
          id: program.id,
          label: program.name,
        }))}
        activityOptions={activities.map((activity) => ({
          id: activity.id,
          label: `${activity.title} — ${formatDate(activity.date)}`,
        }))}
      />
    </FormShell>
  );
}
