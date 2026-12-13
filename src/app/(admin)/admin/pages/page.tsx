import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Eye, Pencil, Plus } from "lucide-react";

import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_PAGE_APPEARANCES } from "@/content/page-appearance";
import { deletePageAppearance } from "@/server/actions/page-appearance";
import { getAdminPageAppearances } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Tampilan Halaman" };
export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const savedPages = await getAdminPageAppearances();
  const savedByKey = new Map(savedPages.map((page) => [page.pageKey, page]));
  const pages = Object.entries(PUBLIC_PAGE_APPEARANCES).map(([key, defaults]) => ({
    key,
    defaults,
    saved: savedByKey.get(key),
  }));
  const hasAvailablePage = pages.some((page) => !page.saved);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tampilan Halaman"
        description="Atur gambar latar, judul, dan subjudul untuk beranda dan setiap menu publik."
        action={
          hasAvailablePage ? (
            <Button asChild>
              <Link href="/admin/pages/new">
                <Plus aria-hidden="true" />
                Tambah Pengaturan
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {pages.map(({ key, defaults, saved }) => (
          <article
            key={key}
            className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center"
          >
            <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-bg-secondary sm:w-40">
              {saved?.backgroundUrl ? (
                <Image
                  src={saved.backgroundUrl}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Eye className="size-6 text-text-muted" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg text-text-main">
                  {defaults.label}
                </h2>
                <Badge variant="outline">
                  {saved ? "Disesuaikan" : "Bawaan"}
                </Badge>
              </div>
              <p className="break-words text-sm font-medium text-text-main">
                {saved?.title ?? defaults.title}
              </p>
              <p className="line-clamp-2 text-sm leading-relaxed text-text-muted">
                {saved?.subtitle ?? defaults.subtitle}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {saved ? (
                  <>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/pages/${key}/edit`}>
                        <Pencil aria-hidden="true" />
                        Ubah
                      </Link>
                    </Button>
                    <DeleteButton
                      id={key}
                      label={`pengaturan ${defaults.label}`}
                      action={deletePageAppearance}
                      description="Pengaturan khusus dihapus dan halaman kembali ke judul, subjudul, serta latar bawaan. Gambar tersimpan yang sudah tidak digunakan akan dihapus dari Cloudinary."
                    />
                  </>
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/pages/new?pageKey=${key}`}>
                      <Plus aria-hidden="true" />
                      Atur Halaman
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
