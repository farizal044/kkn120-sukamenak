import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, ExternalLink, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getSocialMediaLinkDetails } from "@/lib/social-media";

export type ActivityCardData = {
  id: string;
  slug: string;
  title: string;
  dateLabel: string;
  category: string;
  description: string;
  location: string | null;
  coverUrl: string | null;
  socialMediaUrl: string | null;
  programs: { name: string; slug: string }[];
};

export function ActivityCard({ activity }: { activity: ActivityCardData }) {
  const socialMediaUrl = activity.socialMediaUrl;
  const socialMedia = socialMediaUrl
    ? getSocialMediaLinkDetails(socialMediaUrl)
    : null;

  return (
    <Card className="h-full shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      {activity.coverUrl ? (
        <Link
          href={`/kegiatan/${activity.slug}`}
          aria-label={`Lihat detail ${activity.title}`}
          className="block overflow-hidden rounded-t-xl"
        >
          <div className="relative aspect-[16/9] bg-bg-secondary">
            <Image
              src={activity.coverUrl}
              alt={`Foto sampul kegiatan ${activity.title}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        </Link>
      ) : null}
      <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="border-brand-copper/30 bg-brand-copper/10 text-[#8a5f40]"
          >
            {activity.category}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-text-muted">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {activity.dateLabel}
          </span>
        </div>

        <div className="space-y-2">
          <h3 className="font-heading text-xl leading-snug text-text-main">
            <Link
              href={`/kegiatan/${activity.slug}`}
              className="transition-colors hover:text-brand-slate"
            >
              {activity.title}
            </Link>
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-text-muted">
            {activity.description}
          </p>
          <Link
            href={`/kegiatan/${activity.slug}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-slate transition-colors hover:text-brand-copper"
          >
            Lihat detail
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-auto space-y-2 border-t pt-4 text-xs text-text-muted">
          {activity.location ? (
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {activity.location}
            </p>
          ) : null}
          {socialMedia && socialMediaUrl ? (
            <a
              href={socialMediaUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-slate transition-colors hover:text-brand-copper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Lihat media di {socialMedia.platform}
            </a>
          ) : null}
          {activity.programs.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {activity.programs.map((program) => (
                <Link
                  key={program.slug}
                  href={`/program-kerja/${program.slug}`}
                  className="rounded-full border px-2 py-0.5 text-[11px] text-text-muted transition-colors hover:border-brand-copper hover:text-brand-slate"
                >
                  {program.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
