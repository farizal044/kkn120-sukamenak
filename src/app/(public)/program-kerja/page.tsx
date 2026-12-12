import type { Metadata } from "next";
import type { Sector } from "@prisma/client";
import { FolderKanban } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { ProgramFilter } from "@/components/public/program-filter";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate } from "@/lib/format";
import { getPrograms } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Program Kerja",
  description:
    "Daftar program kerja KKN Sukamenak 120 pada sektor pendidikan, kesehatan, serta ekonomi dan UMKM.",
};

const VALID_SECTORS: Sector[] = [
  "PENDIDIKAN_KESENIAN_OLAHRAGA",
  "KESEHATAN",
  "EKONOMI_UMKM",
];

type ProgramKerjaPageProps = {
  searchParams: { sector?: string };
};

function parseSector(value: string | undefined): Sector | "ALL" {
  if (value && VALID_SECTORS.includes(value as Sector)) {
    return value as Sector;
  }
  return "ALL";
}

export default async function ProgramKerjaPage({
  searchParams,
}: ProgramKerjaPageProps) {
  const programs = await getPrograms();
  const initialSector = parseSector(searchParams.sector);

  const cards = programs.map((program) => ({
    id: program.id,
    name: program.name,
    slug: program.slug,
    sector: program.sector,
    status: program.status,
    description: program.description,
    plannedDateLabel: program.plannedDate ? formatDate(program.plannedDate) : null,
    coverUrl: program.coverUrl,
  }));

  return (
    <>
      <PageHero
        eyebrow="Program Kerja"
        title="Program Kerja KKN Sukamenak 120"
        description="Telusuri program berdasarkan sektor. Setiap program memuat tujuan, sasaran, kegiatan, dan dokumentasi terkait."
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {programs.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="Belum ada program kerja"
            description="Program kerja yang dipublikasikan admin akan tampil di halaman ini."
          />
        ) : (
          <ProgramFilter programs={cards} initialSector={initialSector} />
        )}
      </div>
    </>
  );
}
