import type { Metadata } from "next";

import { PageAppearanceForm } from "@/components/admin/forms/page-appearance-form";
import { FormShell } from "@/components/admin/form-shell";
import {
  isPublicPageKey,
  PUBLIC_PAGE_APPEARANCES,
} from "@/content/page-appearance";
import { getAdminPageAppearances } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Tambah Pengaturan Halaman" };
export const dynamic = "force-dynamic";

type NewPageAppearancePageProps = {
  searchParams: { pageKey?: string };
};

export default async function NewPageAppearancePage({
  searchParams,
}: NewPageAppearancePageProps) {
  const savedPages = await getAdminPageAppearances();
  const savedKeys = new Set(savedPages.map((page) => page.pageKey));
  const pageOptions = Object.entries(PUBLIC_PAGE_APPEARANCES)
    .filter(([key]) => !savedKeys.has(key))
    .map(([key, defaults]) => ({
      key: key as keyof typeof PUBLIC_PAGE_APPEARANCES,
      label: defaults.label,
      title: defaults.title,
      subtitle: defaults.subtitle,
    }));

  const requestedKey =
    searchParams.pageKey && isPublicPageKey(searchParams.pageKey)
      ? searchParams.pageKey
      : undefined;
  const initialPage =
    pageOptions.find((option) => option.key === requestedKey) ?? pageOptions[0];

  return (
    <FormShell
      title="Tambah Pengaturan Halaman"
      description="Sesuaikan tampilan hero menu publik dengan gambar latar, judul, dan subjudul."
      backHref="/admin/pages"
    >
      {initialPage ? (
        <PageAppearanceForm
          mode="create"
          pageOptions={pageOptions}
          defaultValues={{
            pageKey: initialPage.key,
            title: initialPage.title,
            subtitle: initialPage.subtitle,
            backgroundUrl: "",
            backgroundCloudinaryId: "",
          }}
        />
      ) : (
        <p className="rounded-lg border border-dashed p-6 text-sm text-text-muted">
          Semua halaman publik sudah memiliki pengaturan. Pilih halaman di daftar
          untuk mengubah atau menghapus pengaturannya.
        </p>
      )}
    </FormShell>
  );
}
