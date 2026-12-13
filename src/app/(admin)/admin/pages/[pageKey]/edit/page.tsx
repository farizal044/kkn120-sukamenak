import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageAppearanceForm } from "@/components/admin/forms/page-appearance-form";
import { FormShell } from "@/components/admin/form-shell";
import {
  isPublicPageKey,
  PUBLIC_PAGE_APPEARANCES,
} from "@/content/page-appearance";
import { getAdminPageAppearance } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Ubah Pengaturan Halaman" };
export const dynamic = "force-dynamic";

type EditPageAppearancePageProps = {
  params: { pageKey: string };
};

export default async function EditPageAppearancePage({
  params,
}: EditPageAppearancePageProps) {
  if (!isPublicPageKey(params.pageKey)) notFound();

  const page = await getAdminPageAppearance(params.pageKey);
  if (!page) notFound();

  const defaults = PUBLIC_PAGE_APPEARANCES[params.pageKey];
  const pageOptions = [
    {
      key: params.pageKey,
      label: defaults.label,
      title: defaults.title,
      subtitle: defaults.subtitle,
    },
  ];

  return (
    <FormShell
      title={`Ubah ${defaults.label}`}
      description="Simpan perubahan untuk memperbarui tampilan halaman publik."
      backHref="/admin/pages"
    >
      <PageAppearanceForm
        mode="edit"
        pageOptions={pageOptions}
        defaultValues={{
          pageKey: params.pageKey,
          title: page.title,
          subtitle: page.subtitle,
          backgroundUrl: page.backgroundUrl ?? "",
          backgroundCloudinaryId: page.backgroundCloudinaryId ?? "",
        }}
      />
    </FormShell>
  );
}
