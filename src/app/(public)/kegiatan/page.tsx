import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";

import { ActivityCard } from "@/components/public/activity-card";
import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { getActivities } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kegiatan",
  description:
    "Dokumentasi kegiatan KKN Sukamenak 120 yang telah dilaksanakan.",
};

export default async function KegiatanPage() {
  const activities = await getActivities("desc");

  return (
    <>
      <PageHero
        eyebrow="Kegiatan"
        title="Kegiatan KKN Sukamenak 120"
        description="Catatan kegiatan yang dilaksanakan oleh tim, diurutkan dari yang terbaru."
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {activities.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Belum ada kegiatan"
            description="Kegiatan yang dicatat admin akan tampil di halaman ini."
            action={
              <Button asChild variant="outline">
                <Link href="/program-kerja">Lihat program kerja</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity, index) => (
              <Reveal key={activity.id} delay={index * 0.04}>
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
                    programs: activity.programs,
                  }}
                />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
