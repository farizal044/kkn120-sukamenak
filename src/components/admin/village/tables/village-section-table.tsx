"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLISHED_STATUS_META } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { deleteVillageSection } from "@/server/actions/village";

export type VillageSectionRow = {
  id: string;
  title: string;
  order: number;
  published: boolean;
  updatedAt: Date;
};

const columns: ColumnDef<VillageSectionRow>[] = [
  {
    accessorKey: "title",
    header: "Judul Narasi",
    cell: ({ row }) => (
      <p className="min-w-[200px] font-medium text-text-main">
        {row.original.title}
      </p>
    ),
  },
  {
    accessorKey: "order",
    header: "Urutan",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">{row.original.order}</span>
    ),
  },
  {
    accessorKey: "published",
    header: "Visibilitas",
    cell: ({ row }) => {
      const meta = PUBLISHED_STATUS_META[
        row.original.published ? "PUBLISHED" : "HIDDEN"
      ];
      return (
        <Badge variant="outline" className={meta.className}>
          {meta.label}
        </Badge>
      );
    },
  },
  {
    accessorKey: "updatedAt",
    header: "Diperbarui",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {formatDate(row.original.updatedAt)}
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
            href={`/admin/village-profile/sections/${row.original.id}/edit`}
            aria-label={`Edit narasi ${row.original.title}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.title}
          action={deleteVillageSection}
        />
      </div>
    ),
  },
];

export function VillageSectionTable({ data }: { data: VillageSectionRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari judul narasi..."
      emptyMessage="Belum ada narasi profil. Tambahkan narasi pertama."
    />
  );
}
