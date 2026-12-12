import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProgramForm } from "@/components/admin/forms/program-form";
import { FormShell } from "@/components/admin/form-shell";
import { toDateInputValue } from "@/lib/format";
import { getProgramById } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Edit Program" };

type EditProgramPageProps = {
  params: { id: string };
};

export default async function EditProgramPage({ params }: EditProgramPageProps) {
  const program = await getProgramById(params.id);
  if (!program) notFound();

  return (
    <FormShell
      title="Edit Program Kerja"
      description="Perubahan akan langsung ditampilkan pada halaman publik terkait."
      backHref="/admin/programs"
    >
      <ProgramForm
        mode="edit"
        programId={program.id}
        defaultValues={{
          name: program.name,
          sector: program.sector,
          description: program.description,
          objectives: program.objectives.length ? program.objectives : [""],
          targetAudience: program.targetAudience.length
            ? program.targetAudience
            : [""],
          status: program.status,
          plannedDate: toDateInputValue(program.plannedDate),
          coverUrl: program.coverUrl ?? "",
          coverCloudinaryId: program.coverCloudinaryId ?? "",
        }}
      />
    </FormShell>
  );
}
