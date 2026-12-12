import type { Metadata } from "next";

import { ProgramForm } from "@/components/admin/forms/program-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Program" };

export default function NewProgramPage() {
  return (
    <FormShell
      title="Tambah Program Kerja"
      description="Isi detail program. Slug akan dibuat otomatis dan dicek unik."
      backHref="/admin/programs"
    >
      <ProgramForm mode="create" />
    </FormShell>
  );
}
