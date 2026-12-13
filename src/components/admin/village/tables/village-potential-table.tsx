"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { VillagePotentialCategory } from "@prisma/client";
import { Pencil } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PUBLISHED_STATUS_META,
  VILLAGE_POTENTIAL_CATEGORY_LABELS,
} from "@/lib/constants";
import { deleteVillagePotential } from "@/server/actions/village";

export type VillagePotentialRow = {
  id: string;
  title: string;
  category: VillagePotentialCategory;
  commodities: string[];
  landAreaHectare: number | null;
  farmerCount: number | null;
  order: number;
  published: boolean;
};

const columns: ColumnDef<VillagePotentialRow>[] = [
  {
    accessorKey: "title",
    header: "Potensi",
    cell: ({ row }) => (
      <div className="min-w-[180px]">
        <p className="font-medium text-text-main">{row.original.title}</p>
        <p className="text-xs text-text-muted">
          {VILLAGE_POTENTIAL_CATEGORY_LABELS[row.original.category]}
        </p>
      </div>
    ),
  },
  {
    id: "commodities",
    header: "Komoditas",
    accessorFn: (row) => row.commodities.join(" "),
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.commodities.length > 0
          ? row.original.commodities.join(", ")
          : "-"}
      </span>
    ),
  },
  {
    id: "landArea",
    header: "Luas Lahan",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.landAreaHectare !== null
          ? `${row.original.landAreaHectare.toLocaleString("id-ID")} ha`
          : "-"}
      </span>
    ),
  },
  {
    accessorKey: "farmerCount",
    header: "Petani",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.farmerCount !== null
          ? row.original.farmerCount.toLocaleString("id-ID")
          : "-"}
      </span>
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
            href={`/admin/village-profile/potentials/${row.original.id}/edit`}
            aria-label={`Edit potensi ${row.original.title}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.title}
          action={deleteVillagePotential}
          description="Potensi desa dan foto yang terkait akan dihapus. Berkas di Cloudinary ikut dibersihkan bila memungkinkan."
        />
      </div>
    ),
  },
];

export function VillagePotentialTable({
  data,
}: {
  data: VillagePotentialRow[];
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari potensi atau komoditas..."
      emptyMessage="Belum ada potensi desa. Tambahkan potensi pertama."
    />
  );
}
