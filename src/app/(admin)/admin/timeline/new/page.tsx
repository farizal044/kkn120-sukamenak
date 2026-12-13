import type { Metadata } from "next";

import { ProgramForm } from "@/components/admin/forms/program-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Program Timeline" };

export default function NewTimelineProgramPage() {
  return (
    <FormShell
      title="Tambah Program ke Timeline"
      description="Data program, tanggal, dan status yang sama akan digunakan di halaman Program Kerja dan Timeline."
      backHref="/admin/timeline"
    >
      <ProgramForm mode="create" returnPath="/admin/timeline" />
    </FormShell>
  );
}
