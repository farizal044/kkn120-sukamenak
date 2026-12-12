import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  HeartPulse,
  Images,
  MapPin,
  Store,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { MediaGallery } from "@/components/public/media-gallery";
import { ProgramCard } from "@/components/public/program-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/content/site";
import { SECTOR_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import {
  getLatestApprovedMedia,
  getLatestPrograms,
  getProgramSectorCounts,
} from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description: siteConfig.description,
};

const SECTOR_CARDS = [
  {
    sector: "PENDIDIKAN_KESENIAN_OLAHRAGA" as const,
    icon: GraduationCap,
  },
  { sector: "KESEHATAN" as const, icon: HeartPulse },
  { sector: "EKONOMI_UMKM" as const, icon: Store },
];

export default async function HomePage() {
  const [programs, sectorGroups, media] = await Promise.all([
    getLatestPrograms(3),
    getProgramSectorCounts(),
    getLatestApprovedMedia(6),
  ]);

  const counts = new Map(
    sectorGroups.map((group) => [group.sector, group._count._all]),
  );

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-32 -top-24 size-96 rounded-full bg-brand-gold/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-brand-copper/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:pb-24 lg:pt-20">
          <Reveal className="max-w-2xl space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-copper/30 bg-brand-copper/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.22em] text-[#8a5f40]">
              {siteConfig.university}
            </p>
            <h1 className="font-heading text-4xl leading-[1.1] text-text-main sm:text-5xl lg:text-6xl">
              {siteConfig.name}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-text-muted sm:text-lg">
              {siteConfig.description}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/program-kerja">
                  Jelajahi Program Kerja
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/dokumentasi">Lihat Dokumentasi</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-2xl bg-brand-slate p-8 text-white shadow-xl sm:p-10">
              <div
                className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(221,190,169,0.28),transparent_60%)]"
                aria-hidden="true"
              />
              <div className="relative space-y-6">
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-gold">
                  Program Pengabdian
                </p>
                <p className="font-heading text-5xl leading-none text-brand-gold sm:text-6xl">
                  120
                </p>
                <div className="space-y-1">
                  <p className="font-heading text-2xl">{siteConfig.village}</p>
                  <p className="text-sm text-white/70">{siteConfig.university}</p>
                </div>
                <div className="grid gap-2 border-t border-white/15 pt-6 text-sm text-white/75">
                  <p>Profil KKN dan desa</p>
                  <p>Program kerja & kegiatan</p>
                  <p>Hasil, dampak, dan dokumentasi</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Tentang"
            title="Ringkasan Desa Sukamenak"
            description="Gambaran singkat mengenai lokasi dan masyarakat sasaran program KKN."
          />
        </Reveal>
        <Reveal delay={0.05} className="mt-8">
          {siteConfig.villageSummary ? (
            <div className="rounded-xl border bg-bg-secondary p-6 text-sm leading-relaxed text-text-muted sm:p-8 sm:text-base">
              {siteConfig.villageSummary}
            </div>
          ) : (
            <EmptyState
              icon={MapPin}
              title="Ringkasan desa belum tersedia"
              description="Teks profil desa akan tampil setelah pengurus melengkapinya."
            />
          )}
        </Reveal>
      </section>

      <section className="bg-bg-secondary">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Fokus Pengabdian"
              title="Tiga Sektor Program"
              description="Program kerja kelompok dikelompokkan ke dalam tiga sektor utama."
            />
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SECTOR_CARDS.map((card, index) => {
              const Icon = card.icon;
              const count = counts.get(card.sector) ?? 0;
              return (
                <Reveal key={card.sector} delay={index * 0.05}>
                  <Link
                    href={`/program-kerja?sector=${card.sector}`}
                    className="group flex h-full flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-copper/50 hover:shadow-md"
                  >
                    <span className="flex size-12 items-center justify-center rounded-xl bg-brand-gold/25 text-brand-slate">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-heading text-xl text-text-main">
                        {SECTOR_LABELS[card.sector]}
                      </h3>
                      <p className="text-sm text-text-muted">
                        {count > 0
                          ? `${count} program kerja terdaftar`
                          : "Belum ada program pada sektor ini"}
                      </p>
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-brand-slate">
                      Lihat program
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Program Kerja"
            title="Program Terbaru"
            description="Program kerja yang terakhir diperbarui oleh admin."
            action={
              <Button asChild variant="outline">
                <Link href="/program-kerja">
                  Lihat semua
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </Reveal>

        <div className="mt-8">
          {programs.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="Belum ada program kerja"
              description="Program kerja yang dipublikasikan admin akan tampil di sini."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program, index) => (
                <Reveal key={program.id} delay={index * 0.05}>
                  <ProgramCard
                    program={{
                      id: program.id,
                      name: program.name,
                      slug: program.slug,
                      sector: program.sector,
                      status: program.status,
                      description: program.description,
                      plannedDateLabel: program.plannedDate
                        ? formatDate(program.plannedDate)
                        : null,
                    }}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-bg-secondary">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Dokumentasi"
              title="Galeri Pilihan"
              description="Dokumentasi kegiatan yang telah disetujui untuk tampil publik."
              action={
                <Button asChild variant="outline">
                  <Link href="/dokumentasi">
                    Semua dokumentasi
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
          </Reveal>

          <div className="mt-8">
            {media.length === 0 ? (
              <EmptyState
                icon={Images}
                title="Belum ada media publik"
                description="Media akan tampil setelah admin menyetujui status privasinya."
              />
            ) : (
              <MediaGallery items={media} />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
