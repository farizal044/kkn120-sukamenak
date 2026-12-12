import type { Metadata } from "next";
import { Images } from "lucide-react";

import { MediaGallery } from "@/components/public/media-gallery";
import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { getApprovedMedia } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dokumentasi",
  description:
    "Galeri dokumentasi kegiatan KKN Sukamenak 120 yang telah disetujui untuk tampil publik.",
};

export default async function DokumentasiPage() {
  const media = await getApprovedMedia();

  return (
    <>
      <PageHero
        eyebrow="Dokumentasi"
        title="Galeri Dokumentasi"
        description="Hanya media berstatus disetujui yang ditampilkan. Klik media untuk membuka tampilan penuh."
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {media.length === 0 ? (
          <EmptyState
            icon={Images}
            title="Belum ada dokumentasi publik"
            description="Media akan tampil setelah admin menyetujui status privasinya."
          />
        ) : (
          <Reveal>
            <MediaGallery items={media} />
          </Reveal>
        )}
      </div>
    </>
  );
}
