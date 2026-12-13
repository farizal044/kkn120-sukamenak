"use client";

import { useState } from "react";
import type { Sector } from "@prisma/client";

import { ProgramCard, type ProgramCardData } from "@/components/public/program-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { SECTOR_LABELS, SECTOR_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { FolderKanban } from "lucide-react";

const SECTORS: Sector[] = SECTOR_OPTIONS;

type SectorFilter = Sector | "ALL";

type ProgramFilterProps = {
  programs: ProgramCardData[];
  initialSector?: SectorFilter;
};

export function ProgramFilter({ programs, initialSector = "ALL" }: ProgramFilterProps) {
  const [sector, setSector] = useState<SectorFilter>(
    initialSector === "ALL" || SECTORS.includes(initialSector)
      ? initialSector
      : "ALL",
  );

  const filtered =
    sector === "ALL"
      ? programs
      : programs.filter((program) => program.sector === sector);

  return (
    <div className="space-y-8">
      <div
        className="flex flex-wrap justify-center gap-2"
        role="group"
        aria-label="Filter kategori program"
      >
        <button
          type="button"
          onClick={() => setSector("ALL")}
          aria-pressed={sector === "ALL"}
          className={cn(
            "min-h-11 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            sector === "ALL"
              ? "border-brand-slate bg-brand-slate text-white"
              : "border-input bg-background text-text-muted hover:border-brand-copper hover:text-brand-slate",
          )}
        >
          Semua
        </button>
        {SECTORS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setSector(value)}
            aria-pressed={sector === value}
            className={cn(
              "min-h-11 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              sector === value
                ? "border-brand-slate bg-brand-slate text-white"
                : "border-input bg-background text-text-muted hover:border-brand-copper hover:text-brand-slate",
            )}
          >
            {SECTOR_LABELS[value]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Belum ada program pada sektor ini"
          description="Program kerja yang dipublikasikan admin akan tampil di sini."
          action={
            sector !== "ALL" ? (
              <Button type="button" variant="outline" onClick={() => setSector("ALL")}>
                Tampilkan semua program
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      )}
    </div>
  );
}
