"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { ProgramStatus, Sector } from "@prisma/client";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { PROGRAM_STATUS_META, SECTOR_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { deleteProgram } from "@/server/actions/program";

export type ProgramRow = {
  id: string;
  name: string;
  slug: string;
  sector: Sector;
  status: ProgramStatus;
  plannedDate: Date | null;
  updatedAt: Date;
};

function getColumns(managementPath: string): ColumnDef<ProgramRow>[] {
  return [
    {
      accessorKey: "name",
      header: "Nama Program",
      cell: ({ row }) => (
        <div className="min-w-[180px]">
          <p className="font-medium text-text-main">{row.original.name}</p>
          <p className="text-xs text-text-muted">/{row.original.slug}</p>
        </div>
      ),
    },
    {
      accessorKey: "sector",
      header: "Sektor",
      cell: ({ row }) => (
        <span className="text-sm text-text-muted">
          {SECTOR_LABELS[row.original.sector]}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const meta = PROGRAM_STATUS_META[row.original.status];
        return (
          <Badge variant="outline" className={meta.className}>
            {meta.label}
          </Badge>
        );
      },
    },
    {
      accessorKey: "plannedDate",
      header: "Tanggal Rencana",
      cell: ({ row }) => (
        <span className="text-sm text-text-muted">
          {formatDate(row.original.plannedDate)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button asChild variant="ghost" size="icon">
            <Link
              href={`${managementPath}/${row.original.id}/edit`}
              aria-label={`Edit ${row.original.name}`}
            >
              <Pencil aria-hidden="true" />
            </Link>
          </Button>
          <DeleteButton
            id={row.original.id}
            label={row.original.name}
            action={deleteProgram}
            description={
              managementPath === "/admin/timeline"
                ? "Program yang dihapus dari sini akan dihapus sepenuhnya dari seluruh website, bukan hanya dari timeline."
                : "Program yang dihapus juga akan dilepas dari kegiatan dan media terkait."
            }
          />
        </div>
      ),
    },
  ];
}

export function ProgramTable({
  data,
  managementPath = "/admin/programs",
}: {
  data: ProgramRow[];
  managementPath?: string;
}) {
  return (
    <DataTable
      columns={getColumns(managementPath)}
      data={data}
      searchPlaceholder="Cari nama program..."
      emptyMessage="Belum ada program kerja. Tambahkan program pertama."
    />
  );
}
