import type { Metadata } from "next";
import { CalendarRange, MapPin } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMonthYear } from "@/lib/format";
import { getActivities } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Timeline",
  description:
    "Linimasa kegiatan KKN Sukamenak 120 dari awal hingga akhir pelaksanaan.",
};

export default async function TimelinePage() {
  const activities = await getActivities("asc");

  const groups: {
    key: string;
    label: string;
    items: typeof activities;
  }[] = [];

  for (const activity of activities) {
    const key = activity.date.toISOString().slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.key === key) {
      last.items.push(activity);
    } else {
      groups.push({
        key,
        label: formatMonthYear(activity.date),
        items: [activity],
      });
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Timeline"
        title="Linimasa Kegiatan"
        description="Urutan kronologis kegiatan KKN Sukamenak 120 dari bulan ke bulan."
      />

      <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        {groups.length === 0 ? (
          <EmptyState
            icon={CalendarRange}
            title="Timeline belum tersedia"
            description="Kegiatan yang dicatat admin akan tersusun otomatis di sini."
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
                    {group.items.map((activity) => (
                      <li key={activity.id} className="relative">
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
                              {activity.category}
                            </Badge>
                            <span className="text-xs text-text-muted">
                              {formatDate(activity.date)}
                            </span>
                          </div>
                          <h3 className="mt-2 font-heading text-lg text-text-main">
                            {activity.title}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-text-muted">
                            {activity.description}
                          </p>
                          {activity.location ? (
                            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-text-muted">
                              <MapPin className="size-3.5" aria-hidden="true" />
                              {activity.location}
                            </p>
                          ) : null}
                        </article>
                      </li>
                    ))}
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
