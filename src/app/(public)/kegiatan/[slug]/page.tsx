import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Target } from "lucide-react";

import { MediaGallery } from "@/components/public/media-gallery";
import { ContentDetailHero } from "@/components/public/content-detail-hero";
import { PageHero } from "@/components/public/page-hero";
import { SocialMediaEmbed } from "@/components/public/social-media-embed";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SECTOR_LABELS } from "@/lib/constants";
import { formatLongDate } from "@/lib/format";
import { getActivityBySlug } from "@/server/queries/public";

export const dynamic = "force-dynamic";

type ActivityDetailPageProps = {
  params: { slug: string };
};

export async function generateMetadata({
  params,
}: ActivityDetailPageProps): Promise<Metadata> {
  const activity = await getActivityBySlug(params.slug);
  if (!activity) {
    notFound();
  }

  return {
    title: activity.title,
    description: activity.description.slice(0, 160),
  };
}

export default async function ActivityDetailPage({
  params,
}: ActivityDetailPageProps) {
  const activity = await getActivityBySlug(params.slug);
  if (!activity) notFound();

  return (
    <>
      {activity.coverUrl ? (
        <ContentDetailHero
          eyebrow="Kegiatan"
          title={activity.title}
          coverUrl={activity.coverUrl}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-white/30 bg-slate-950/35 text-white"
            >
              {activity.category}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-white/90">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {formatLongDate(activity.date)}
            </span>
            {activity.location ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-white/90">
                <MapPin className="size-3.5" aria-hidden="true" />
                {activity.location}
              </span>
            ) : null}
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="-ml-2 text-white hover:bg-white/15 hover:text-white"
          >
            <Link href="/kegiatan">
              <ArrowLeft aria-hidden="true" />
              Kembali ke daftar kegiatan
            </Link>
          </Button>
        </ContentDetailHero>
      ) : (
        <PageHero eyebrow="Kegiatan" title={activity.title}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-brand-copper/30 bg-brand-copper/10 text-[#8a5f40]"
            >
              {activity.category}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {formatLongDate(activity.date)}
            </span>
            {activity.location ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                <MapPin className="size-3.5" aria-hidden="true" />
                {activity.location}
              </span>
            ) : null}
          </div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mt-4">
            <Link href="/kegiatan">
              <ArrowLeft aria-hidden="true" />
              Kembali ke daftar kegiatan
            </Link>
          </Button>
        </PageHero>
      )}

      <div
        className={`mx-auto w-full max-w-6xl space-y-14 px-4 pb-14 sm:px-6 lg:px-8 ${
          activity.coverUrl
            ? "relative z-10 -mt-20 rounded-t-3xl bg-background pt-10 shadow-[0_-24px_70px_rgba(15,23,42,0.12)] sm:-mt-24 sm:pt-12"
            : "py-14"
        }`}
      >
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
          <Reveal>
            <article className="space-y-4">
              <h2 className="font-heading text-2xl text-text-main">
                Deskripsi Kegiatan
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-text-muted sm:text-base">
                {activity.description}
              </p>
            </article>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="space-y-4 rounded-xl border bg-bg-secondary p-6">
              <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-brand-copper">
                <Target className="size-4" aria-hidden="true" />
                Program Terkait
              </p>
              {activity.programs.length === 0 ? (
                <p className="text-sm leading-relaxed text-text-muted">
                  Kegiatan ini belum dikaitkan ke program kerja.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {activity.programs.map((program) => (
                    <li key={program.id}>
                      <Link
                        href={`/program-kerja/${program.slug}`}
                        className="block rounded-lg border bg-card p-3 transition-colors hover:border-brand-copper"
                      >
                        <span className="block font-medium text-text-main">
                          {program.name}
                        </span>
                        <span className="text-xs text-text-muted">
                          {SECTOR_LABELS[program.sector]}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </div>

        {activity.socialMediaUrl ? (
          <Reveal>
            <SocialMediaEmbed
              title={activity.title}
              url={activity.socialMediaUrl}
            />
          </Reveal>
        ) : null}

        {activity.outcomes.length > 0 ? (
          <section className="space-y-6">
            <Reveal>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-brand-copper">
                  Hasil & Dampak
                </p>
                <h2 className="font-heading text-2xl text-text-main">
                  Dampak Kegiatan
                </h2>
              </div>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-2">
              {activity.outcomes.map((outcome) => (
                <Reveal key={outcome.id}>
                  <article className="h-full space-y-3 rounded-xl border bg-card p-5 shadow-sm">
                    <h3 className="font-heading text-lg text-text-main">
                      {outcome.title}
                    </h3>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-text-muted">
                      {outcome.description}
                    </p>
                    {outcome.evidence.length > 0 ? (
                      <ul className="space-y-2 border-t pt-3">
                        {outcome.evidence.map((evidence) => (
                          <li key={evidence.id}>
                            <a
                              href={evidence.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="block rounded-lg border bg-bg-secondary px-3 py-2 text-sm text-text-main transition-colors hover:border-brand-copper"
                            >
                              <span className="font-medium">{evidence.label}</span>
                              <span className="ml-2 text-xs capitalize text-text-muted">
                                {evidence.type}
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
          </section>
        ) : null}

        {activity.media.length > 0 ? (
          <section className="space-y-6">
            <Reveal>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-brand-copper">
                  Dokumentasi
                </p>
                <h2 className="font-heading text-2xl text-text-main">
                  Media Kegiatan
                </h2>
              </div>
            </Reveal>
            <MediaGallery items={activity.media} />
          </section>
        ) : null}
      </div>
    </>
  );
}
