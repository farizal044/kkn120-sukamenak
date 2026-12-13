import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  FileText,
  Images,
  Target,
  Users,
} from "lucide-react";

import { ActivityCard } from "@/components/public/activity-card";
import { ContentDetailHero } from "@/components/public/content-detail-hero";
import { MediaGallery } from "@/components/public/media-gallery";
import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PROGRAM_STATUS_META, SECTOR_LABELS } from "@/lib/constants";
import { formatDate, formatLongDate } from "@/lib/format";
import { isCloudinaryUrl } from "@/lib/media";
import { getProgramBySlug } from "@/server/queries/public";

export const dynamic = "force-dynamic";

type ProgramDetailPageProps = {
  params: { slug: string };
};

export async function generateMetadata({
  params,
}: ProgramDetailPageProps): Promise<Metadata> {
  const program = await getProgramBySlug(params.slug);
  if (!program) {
    notFound();
  }

  return {
    title: program.name,
    description: program.description.slice(0, 160),
  };
}

export default async function ProgramDetailPage({
  params,
}: ProgramDetailPageProps) {
  const program = await getProgramBySlug(params.slug);
  if (!program) notFound();

  const status = PROGRAM_STATUS_META[program.status];

  return (
    <>
      {program.coverUrl ? (
        <ContentDetailHero
          eyebrow="Program Kerja"
          title={program.name}
          coverUrl={program.coverUrl}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-white/30 bg-slate-950/35 text-white"
            >
              {SECTOR_LABELS[program.sector]}
            </Badge>
            <Badge variant="outline" className={status.className}>
              {status.label}
            </Badge>
            {program.plannedDate ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-white/90">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Rencana: {formatLongDate(program.plannedDate)}
              </span>
            ) : null}
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 text-white hover:bg-white/15 hover:text-white"
          >
            <Link href="/program-kerja">
              <ArrowLeft aria-hidden="true" />
              Kembali ke daftar program
            </Link>
          </Button>
        </ContentDetailHero>
      ) : (
        <PageHero eyebrow="Program Kerja" title={program.name}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-brand-copper/30 bg-brand-copper/10 text-[#8a5f40]"
            >
              {SECTOR_LABELS[program.sector]}
            </Badge>
            <Badge variant="outline" className={status.className}>
              {status.label}
            </Badge>
            {program.plannedDate ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Rencana: {formatLongDate(program.plannedDate)}
              </span>
            ) : null}
          </div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mt-4">
            <Link href="/program-kerja">
              <ArrowLeft aria-hidden="true" />
              Kembali ke daftar program
            </Link>
          </Button>
        </PageHero>
      )}

      <div
        className={`mx-auto w-full max-w-6xl space-y-14 px-4 pb-14 sm:px-6 lg:px-8 ${
          program.coverUrl
            ? "relative z-10 -mt-20 rounded-t-3xl bg-background pt-10 shadow-[0_-24px_70px_rgba(15,23,42,0.12)] sm:-mt-24 sm:pt-12"
            : "py-14"
        }`}
      >
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
          <Reveal>
            <article className="space-y-4">
              <h2 className="font-heading text-2xl text-text-main">
                Deskripsi Program
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-text-muted sm:text-base">
                {program.description}
              </p>
            </article>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="space-y-6 rounded-xl border bg-bg-secondary p-6">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-brand-copper">
                  <Target className="size-4" aria-hidden="true" />
                  Tujuan Program
                </p>
                <ul className="space-y-2 text-sm leading-relaxed text-text-muted">
                  {program.objectives.map((objective, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-copper" aria-hidden="true" />
                      {objective}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2 border-t pt-5">
                <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-brand-copper">
                  <Users className="size-4" aria-hidden="true" />
                  Sasaran Penerima Manfaat
                </p>
                <ul className="space-y-2 text-sm leading-relaxed text-text-muted">
                  {program.targetAudience.map((target, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-copper" aria-hidden="true" />
                      {target}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>

        <section className="space-y-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-brand-copper">
                  Pelaksanaan
                </p>
                <h2 className="font-heading text-2xl text-text-main">
                  Kegiatan Terkait
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/kegiatan">Semua kegiatan</Link>
              </Button>
            </div>
          </Reveal>

          {program.activities.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Belum ada kegiatan terkait"
              description="Kegiatan yang dikaitkan admin akan tampil di sini."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {program.activities.map((activity, index) => (
                <Reveal key={activity.id} delay={index * 0.05}>
                  <ActivityCard
                    activity={{
                      id: activity.id,
                      slug: activity.slug,
                      title: activity.title,
                      dateLabel: formatDate(activity.date),
                      category: activity.category,
                      description: activity.description,
                      location: activity.location,
                      coverUrl: activity.coverUrl,
                      socialMediaUrl: activity.socialMediaUrl,
                      programs: [],
                    }}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-6">
          <Reveal>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.24em] text-brand-copper">
                Verifikasi
              </p>
              <h2 className="font-heading text-2xl text-text-main">
                Hasil & Dampak
              </h2>
            </div>
          </Reveal>

          {program.outcomes.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Belum ada hasil terverifikasi"
              description="Hanya hasil yang telah diverifikasi yang ditampilkan di halaman publik."
            />
          ) : (
            <div className="space-y-4">
              {program.outcomes.map((outcome) => (
                <Reveal key={outcome.id}>
                  <article className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
                    <h3 className="font-heading text-lg text-text-main">
                      {outcome.title}
                    </h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-muted">
                      {outcome.description}
                    </p>
                    {outcome.evidence.length > 0 ? (
                      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                        {outcome.evidence.map((evidence) => (
                          <li key={evidence.id}>
                            <a
                              href={evidence.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="flex items-center gap-3 rounded-lg border bg-bg-secondary p-3 text-sm text-text-main transition-colors hover:border-brand-copper"
                            >
                              {evidence.type === "image" &&
                              isCloudinaryUrl(evidence.url) ? (
                                <Image
                                  src={evidence.url}
                                  alt={evidence.label}
                                  width={48}
                                  height={48}
                                  className="size-12 rounded-md object-cover"
                                />
                              ) : (
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-gold/25 text-brand-slate">
                                  <ExternalLink className="size-4" aria-hidden="true" />
                                </span>
                              )}
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium">
                                  {evidence.label}
                                </span>
                                <span className="block text-xs capitalize text-text-muted">
                                  {evidence.type}
                                </span>
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-6">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-brand-copper">
                  Dokumentasi
                </p>
                <h2 className="font-heading text-2xl text-text-main">
                  Media Program
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/dokumentasi">Semua dokumentasi</Link>
              </Button>
            </div>
          </Reveal>

          {program.media.length === 0 ? (
            <EmptyState
              icon={Images}
              title="Belum ada media publik"
              description="Hanya media berstatus disetujui yang ditampilkan."
            />
          ) : (
            <MediaGallery items={program.media} />
          )}
        </section>
      </div>
    </>
  );
}
