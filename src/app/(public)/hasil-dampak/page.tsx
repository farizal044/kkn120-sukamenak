import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FileText, ShieldCheck } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { getVerifiedOutcomes } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hasil & Dampak",
  description:
    "Hasil dan dampak terverifikasi dari program kerja KKN Sukamenak 120 beserta buktinya.",
};

export default async function HasilDampakPage() {
  const outcomes = await getVerifiedOutcomes();

  return (
    <>
      <PageHero
        eyebrow="Hasil & Dampak"
        title="Hasil yang Terverifikasi"
        description="Hanya hasil yang telah diverifikasi yang ditampilkan, lengkap dengan bukti pendukung."
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            Data pada halaman ini telah melewati proses verifikasi pengurus.
            Hasil yang belum terverifikasi tidak ditampilkan.
          </p>
        </div>

        {outcomes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Belum ada hasil terverifikasi"
            description="Hasil dan dampak akan tampil setelah data diverifikasi oleh pengurus."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {outcomes.map((outcome, index) => (
              <Reveal key={outcome.id} delay={index * 0.05}>
                <article className="flex h-full flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm">
                  <div className="space-y-2">
                    <h2 className="font-heading text-xl leading-snug text-text-main">
                      {outcome.title}
                    </h2>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-text-muted">
                      {outcome.description}
                    </p>
                  </div>

                  {outcome.programs.length > 0 ||
                  outcome.activities.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {outcome.programs.map((program) => (
                        <Link
                          key={`program-${program.slug}`}
                          href={`/program-kerja/${program.slug}`}
                          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Badge
                            variant="outline"
                            className="border-brand-copper/30 bg-brand-copper/10 font-normal text-[#8a5f40]"
                          >
                            Program: {program.name}
                          </Badge>
                        </Link>
                      ))}
                      {outcome.activities.map((activity) => (
                        <Link
                          key={`activity-${activity.slug}`}
                          href={`/kegiatan/${activity.slug}`}
                          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <Badge
                            variant="outline"
                            className="font-normal"
                          >
                            Kegiatan: {activity.title}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {outcome.evidence.length > 0 ? (
                    <div className="mt-auto space-y-2 border-t pt-4">
                      <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                        Bukti Pendukung
                      </p>
                      <ul className="space-y-2">
                        {outcome.evidence.map((evidence) => (
                          <li key={evidence.id}>
                            <Link
                              href={evidence.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="flex items-center gap-2 rounded-lg border bg-bg-secondary px-3 py-2 text-sm text-text-main transition-colors hover:border-brand-copper"
                            >
                              <ExternalLink
                                className="size-4 shrink-0 text-brand-copper"
                                aria-hidden="true"
                              />
                              <span className="min-w-0 flex-1 truncate">
                                {evidence.label}
                              </span>
                              <span className="shrink-0 text-xs capitalize text-text-muted">
                                {evidence.type}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
