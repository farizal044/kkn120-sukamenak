import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, CalendarRange } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { PROGRAM_STATUS_META, SECTOR_LABELS } from "@/lib/constants";
import { formatLongDate, formatMonthYear } from "@/lib/format";
import { getTimelinePrograms } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Timeline",
  description:
    "Linimasa program kerja KKN Sukamenak 120 berdasarkan tanggal rencana dan status pelaksanaan.",
};

type TimelineProgram = Awaited<
  ReturnType<typeof getTimelinePrograms>
>[number];

export default async function TimelinePage() {
  const programs = await getTimelinePrograms();
  const scheduledPrograms = programs.filter(
    (program): program is TimelineProgram & { plannedDate: Date } =>
      program.plannedDate !== null,
  );

  const groups: {
    key: string;
    label: string;
    items: typeof scheduledPrograms;
  }[] = [];

  for (const program of scheduledPrograms) {
    const key = program.plannedDate.toISOString().slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.key === key) {
      last.items.push(program);
    } else {
      groups.push({
        key,
        label: formatMonthYear(program.plannedDate),
        items: [program],
      });
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Timeline"
        title="Linimasa Program Kerja"
        description="Jadwal program kerja KKN Sukamenak 120, diurutkan berdasarkan tanggal rencana dan status pelaksanaannya."
      />

      <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        {groups.length === 0 ? (
          <EmptyState
            icon={CalendarRange}
            title="Timeline belum tersedia"
            description="Program kerja dengan tanggal rencana akan tersusun otomatis di sini."
          />
        ) : (
          <div className="space-y-10">
            {groups.map((group, groupIndex) => (
              <Reveal key={group.key} delay={groupIndex * 0.03}>
                <section className="space-y-4">
                  <div className="flex items-center gap-3">
                    <h2 className="font-heading text-xl text-text-main sm:text-2xl">
                      {group.label}
                    </h2>
                    <span className="h-px flex-1 bg-border" aria-hidden="true" />
                  </div>

                  <ol className="relative space-y-4 border-l border-border pl-6">
                    {group.items.map((program) => {
                      const status = PROGRAM_STATUS_META[program.status];

                      return (
                        <li key={program.id} className="relative">
                          <span
                            className="absolute -left-[31px] top-5 size-2.5 rounded-full border-2 border-background bg-brand-copper"
                            aria-hidden="true"
                          />
                          <article className="rounded-xl border bg-card p-5 shadow-sm">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="outline"
                                className="border-brand-copper/30 bg-brand-copper/10 text-[#8a5f40]"
                              >
                                {SECTOR_LABELS[program.sector]}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={status.className}
                              >
                                {status.label}
                              </Badge>
                              <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                                <CalendarDays
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                {formatLongDate(program.plannedDate)}
                              </span>
                            </div>
                            <h3 className="mt-2 font-heading text-lg text-text-main">
                              <Link
                                href={`/program-kerja/${program.slug}`}
                                className="rounded-sm hover:text-brand-copper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {program.name}
                              </Link>
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-text-muted">
                              {program.description}
                            </p>
                          </article>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
