import type { Metadata } from "next";

import { MemberForm } from "@/components/admin/forms/member-form";
import { FormShell } from "@/components/admin/form-shell";

export const metadata: Metadata = { title: "Tambah Anggota" };

export default function NewMemberPage() {
  return (
    <FormShell
      title="Tambah Anggota Tim"
      description="Anggota hanya tampil di halaman publik bila visibilitas diaktifkan."
      backHref="/admin/members"
    >
      <MemberForm mode="create" />
    </FormShell>
  );
}
