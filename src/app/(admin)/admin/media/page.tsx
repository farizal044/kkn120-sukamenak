import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { MediaTable } from "@/components/admin/tables/media-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminMedia } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Media" };
export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const media = await getAdminMedia();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media"
        description="Kelola galeri dokumentasi. Hanya media Disetujui yang tampil di publik."
        action={
          <Button asChild>
            <Link href="/admin/media/new">
              <Plus aria-hidden="true" />
              Tambah Media
            </Link>
          </Button>
        }
      />
      <MediaTable data={media} />
    </div>
  );
}
