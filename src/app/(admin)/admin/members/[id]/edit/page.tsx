import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MemberForm } from "@/components/admin/forms/member-form";
import { FormShell } from "@/components/admin/form-shell";
import { getMemberById } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Edit Anggota" };

type EditMemberPageProps = {
  params: { id: string };
};

export default async function EditMemberPage({ params }: EditMemberPageProps) {
  const member = await getMemberById(params.id);
  if (!member) notFound();

  return (
    <FormShell
      title="Edit Anggota Tim"
      description="Perubahan visibilitas langsung memengaruhi halaman Tim."
      backHref="/admin/members"
    >
      <MemberForm
        mode="edit"
        memberId={member.id}
        defaultValues={{
          name: member.name ?? "",
          role: member.role,
          photoUrl: member.photoUrl ?? "",
          photoCloudinaryId: member.photoCloudinaryId ?? "",
          published: member.published,
        }}
      />
    </FormShell>
  );
}
