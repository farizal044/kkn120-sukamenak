"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { formatDate } from "@/lib/format";
import { deleteActivity } from "@/server/actions/activity";

export type ActivityRow = {
  id: string;
  title: string;
  slug: string;
  date: Date;
  category: string;
  location: string | null;
};

const columns: ColumnDef<ActivityRow>[] = [
  {
    accessorKey: "title",
    header: "Judul Kegiatan",
    cell: ({ row }) => (
      <div className="min-w-[180px]">
        <p className="font-medium text-text-main">{row.original.title}</p>
        <p className="text-xs text-text-muted">/{row.original.slug}</p>
      </div>
    ),
  },
  {
    accessorKey: "date",
    header: "Tanggal",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {formatDate(row.original.date)}
      </span>
    ),
  },
  {
    accessorKey: "category",
    header: "Kategori",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">{row.original.category}</span>
    ),
  },
  {
    accessorKey: "location",
    header: "Lokasi",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.location || "-"}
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
            href={`/admin/activities/${row.original.id}/edit`}
            aria-label={`Edit ${row.original.title}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.title}
          action={deleteActivity}
        />
      </div>
    ),
  },
];

export function ActivityTable({ data }: { data: ActivityRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari judul atau kategori kegiatan..."
      emptyMessage="Belum ada kegiatan. Tambahkan kegiatan pertama."
    />
  );
}
