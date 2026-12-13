"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { VillageStatisticCategory } from "@prisma/client";
import { Pencil } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PUBLISHED_STATUS_META,
  VILLAGE_STATISTIC_CATEGORY_LABELS,
} from "@/lib/constants";
import { deleteVillageStatistic } from "@/server/actions/village";

export type VillageStatisticRow = {
  id: string;
  label: string;
  value: string;
  unit: string | null;
  category: VillageStatisticCategory;
  order: number;
  published: boolean;
};

const columns: ColumnDef<VillageStatisticRow>[] = [
  {
    accessorKey: "label",
    header: "Label",
    cell: ({ row }) => (
      <p className="min-w-[160px] font-medium text-text-main">
        {row.original.label}
      </p>
    ),
  },
  {
    id: "value",
    header: "Nilai",
    accessorFn: (row) => `${row.value} ${row.unit ?? ""}`.trim(),
    cell: ({ row }) => (
      <span className="font-heading text-base text-text-main">
        {row.original.value}
        {row.original.unit ? (
          <span className="ml-1 text-xs font-normal text-text-muted">
            {row.original.unit}
          </span>
        ) : null}
      </span>
    ),
  },
  {
    accessorKey: "category",
    header: "Kategori",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {VILLAGE_STATISTIC_CATEGORY_LABELS[row.original.category]}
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
            href={`/admin/village-profile/statistics/${row.original.id}/edit`}
            aria-label={`Edit statistik ${row.original.label}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.label}
          action={deleteVillageStatistic}
        />
      </div>
    ),
  },
];

export function VillageStatisticTable({
  data,
}: {
  data: VillageStatisticRow[];
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari label statistik..."
      emptyMessage="Belum ada statistik desa. Tambahkan statistik pertama."
    />
  );
}
