"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Pencil } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLISHED_STATUS_META } from "@/lib/constants";
import { deleteVillageSource } from "@/server/actions/village";

export type VillageSourceRow = {
  id: string;
  title: string;
  url: string;
  publishedAt: string | null;
  order: number;
  published: boolean;
};

const columns: ColumnDef<VillageSourceRow>[] = [
  {
    accessorKey: "title",
    header: "Sumber",
    cell: ({ row }) => (
      <div className="min-w-[200px]">
        <p className="font-medium text-text-main">{row.original.title}</p>
        <a
          href={row.original.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-[280px] items-center gap-1 truncate text-xs text-brand-copper underline underline-offset-4 hover:text-brand-slate"
        >
          <span className="truncate">{row.original.url}</span>
          <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
        </a>
      </div>
    ),
  },
  {
    accessorKey: "publishedAt",
    header: "Tanggal Sumber",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.publishedAt ?? "-"}
      </span>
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
    id: "actions",
    header: () => <span className="sr-only">Aksi</span>,
    cell: ({ row }) => (
      <div className="flex justify-end gap-1">
        <Button asChild variant="ghost" size="icon">
          <Link
            href={`/admin/village-profile/sources/${row.original.id}/edit`}
            aria-label={`Edit sumber ${row.original.title}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.title}
          action={deleteVillageSource}
        />
      </div>
    ),
  },
];

export function VillageSourceTable({ data }: { data: VillageSourceRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari judul sumber..."
      emptyMessage="Belum ada sumber data. Tambahkan sumber pertama."
    />
  );
}
