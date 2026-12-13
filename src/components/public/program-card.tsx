import Link from "next/link";
import Image from "next/image";
import type { ProgramStatus, Sector } from "@prisma/client";
import { ArrowUpRight, CalendarDays, FolderKanban } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PROGRAM_STATUS_META, SECTOR_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type ProgramCardData = {
  id: string;
  name: string;
  slug: string;
  sector: Sector;
  status: ProgramStatus;
  description: string;
  plannedDateLabel: string | null;
  coverUrl: string | null;
};

type ProgramCardProps = {
  program: ProgramCardData;
  className?: string;
};

export function ProgramCard({ program, className }: ProgramCardProps) {
  const status = PROGRAM_STATUS_META[program.status];

  return (
    <Link
      href={`/program-kerja/${program.slug}`}
      className={cn(
        "group block h-full rounded-xl transition-transform duration-300 hover:-translate-y-0.5 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      <Card className="flex h-full flex-col shadow-sm transition-shadow duration-300 group-hover:shadow-md">
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-xl bg-bg-secondary">
          {program.coverUrl ? (
            <Image
              src={program.coverUrl}
              alt={`Foto sampul program ${program.name}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full items-center justify-center text-brand-slate/45"
              aria-hidden="true"
            >
              <FolderKanban className="size-9" />
            </div>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex min-h-7 flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-brand-copper/30 bg-brand-copper/10 text-[#8a5f40]">
              {SECTOR_LABELS[program.sector]}
            </Badge>
            <Badge variant="outline" className={status.className}>
              {status.label}
            </Badge>
          </div>

          <div className="space-y-2">
            <h3 className="line-clamp-2 min-h-[3.5rem] font-heading text-xl leading-snug text-text-main">
              {program.name}
            </h3>
            <p className="line-clamp-3 text-sm leading-relaxed text-text-muted">
              {program.description}
            </p>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {program.plannedDateLabel ?? "Tanggal belum ditentukan"}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-brand-slate">
              Detail
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
