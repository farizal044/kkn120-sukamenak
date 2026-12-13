import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  FolderKanban,
  GraduationCap,
  HeartPulse,
  Images,
  Store,
  Zap,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { MediaGallery } from "@/components/public/media-gallery";
import { ProgramCard } from "@/components/public/program-card";
import { VillagePotentialCard } from "@/components/public/village/village-potential-card";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/content/site";
import { PUBLIC_PAGE_APPEARANCES } from "@/content/page-appearance";
import { SECTOR_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import {
  getLatestApprovedMedia,
  getLatestPrograms,
  getPublicPageAppearance,
  getProgramSectorCounts,
} from "@/server/queries/public";
import {
  getLatestVillagePotentials,
  getVillageProfile,
} from "@/server/queries/village";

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
  { sector: "TAMBAHAN" as const, icon: FolderKanban },
  { sector: "INSIDENTAL" as const, icon: Zap },
];

export default async function HomePage() {
  const [
    programs,
    sectorGroups,
    media,
    pageAppearance,
    village,
    latestPotentials,
  ] = await Promise.all([
    getLatestPrograms(3),
    getProgramSectorCounts(),
    getLatestApprovedMedia(6),
    getPublicPageAppearance("home"),
    getVillageProfile(),
    getLatestVillagePotentials(3),
  ]);

  const counts = new Map(
    sectorGroups.map((group) => [group.sector, group._count._all]),
  );
  const heroTitle = pageAppearance?.title ?? PUBLIC_PAGE_APPEARANCES.home.title;
  const heroSubtitle =
    pageAppearance?.subtitle ?? PUBLIC_PAGE_APPEARANCES.home.subtitle;

  return (
    <>
      <section className="relative -mt-20 flex min-h-svh w-full items-center overflow-hidden sm:-mt-24">
        <Image
          src={pageAppearance?.backgroundUrl ?? "/images/bg-desa.png"}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-white/25" aria-hidden="true" />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(255,255,255,0.85)_0%,rgba(255,255,255,0.52)_38%,rgba(255,255,255,0.16)_66%,rgba(255,255,255,0)_86%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-white/45 via-white/20 to-transparent"
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -bottom-6 -left-12 h-56 w-[26rem] sm:h-72 sm:w-[36rem] lg:h-80 lg:w-[32rem]"
          viewBox="0 0 600 320"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hero-wave-gradient" x1="0" y1="0.1" x2="1" y2="0.9">
              <stop stopColor="#cfe08a" />
              <stop offset="0.55" stopColor="#7fae74" />
              <stop offset="1" stopColor="#2e6463" />
            </linearGradient>
          </defs>
          <path
            d="M-20 320 C 10 190 70 118 150 124 C 240 131 300 224 360 320 Z"
            fill="url(#hero-wave-gradient)"
          />
          <path
            d="M-20 320 C 50 232 110 196 185 210 C 255 223 315 272 360 320 Z"
            fill="#2e6463"
            opacity="0.45"
          />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 pb-20 pt-24 text-center sm:px-6 sm:pb-32 sm:pt-20">
          <h1 className="font-heading text-[2.5rem] font-semibold leading-[1.1] text-[#1c353d] sm:text-6xl lg:text-7xl">
            {heroTitle}
          </h1>
          <p className="mt-5 max-w-[45rem] text-sm leading-relaxed text-[#1c353d]/80 sm:mt-4 sm:text-lg lg:text-xl">
            {heroSubtitle}
          </p>
          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:mt-7 sm:w-auto sm:flex-row sm:gap-4">
            <Link
              href="/program-kerja"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-slate px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-slate/25 transition-colors hover:bg-[#1f3a45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-slate sm:w-auto sm:text-base"
            >
              Jelajahi Program Kerja
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link
              href="/dokumentasi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-brand-slate shadow-lg shadow-brand-slate/15 transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-slate focus-visible:ring-offset-2 sm:w-auto sm:text-base"
            >
              <FileText className="size-5" aria-hidden="true" />
              Lihat Dokumentasi
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Tentang"
            title={village?.name ? `Ringkasan ${village.name}` : "Ringkasan Desa"}
            description={
              village?.tagline ??
              "Gambaran singkat mengenai lokasi dan masyarakat sasaran program KKN."
            }
          />
        </Reveal>
        <Reveal delay={0.05} className="mt-8">
          <div className="rounded-xl border bg-bg-secondary p-6 text-sm leading-relaxed text-text-muted sm:p-8 sm:text-base">
            <p>
              {village?.summary ??
                "Informasi profil desa akan tampil setelah admin melengkapi datanya melalui panel admin."}
            </p>
            <Link
              href="/profil-desa"
              className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-copper underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-copper focus-visible:ring-offset-2"
            >
              Baca profil desa
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {latestPotentials.length > 0 ? (
          <div className="mt-12">
            <Reveal>
              <SectionHeading
                eyebrow="Potensi"
                title="Potensi Unggulan Desa"
                description="Sektor dan komoditas yang menjadi kekuatan desa."
                action={
                  <Button asChild variant="outline">
                    <Link href="/profil-desa#profil-potensi">
                      Lihat semua
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                }
              />
            </Reveal>
            <div className="mt-8 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestPotentials.map((potential, index) => (
                <Reveal
                  key={potential.id}
                  delay={index * 0.05}
                  className="h-full"
                >
                  <VillagePotentialCard potential={potential} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="bg-bg-secondary">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Fokus Pengabdian"
              title="Kategori Program"
              description="Telusuri program kerja berdasarkan sektor utama maupun kategori tambahan."
            />
          </Reveal>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
            <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map((program, index) => (
                <Reveal key={program.id} delay={index * 0.05} className="h-full">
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
                      coverUrl: program.coverUrl,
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
