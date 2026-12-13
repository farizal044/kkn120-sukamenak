"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { VillageMapCategory } from "@prisma/client";
import { Pencil } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PUBLISHED_STATUS_META,
  VILLAGE_MAP_CATEGORY_LABELS,
} from "@/lib/constants";
import { deleteVillageMapPoint } from "@/server/actions/village";

export type VillageMapPointRow = {
  id: string;
  name: string;
  category: VillageMapCategory;
  address: string | null;
  latitude: number;
  longitude: number;
  published: boolean;
  order: number;
};

const columns: ColumnDef<VillageMapPointRow>[] = [
  {
    accessorKey: "name",
    header: "Lokasi",
    cell: ({ row }) => (
      <div className="min-w-[180px]">
        <p className="font-medium text-text-main">{row.original.name}</p>
        <p className="text-xs text-text-muted">
          {VILLAGE_MAP_CATEGORY_LABELS[row.original.category]}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "address",
    header: "Alamat",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.address ?? "-"}
      </span>
    ),
  },
  {
    id: "coordinates",
    header: "Koordinat",
    accessorFn: (row) => `${row.latitude}, ${row.longitude}`,
    cell: ({ row }) => (
      <span className="font-mono text-xs text-text-muted">
        {row.original.latitude.toFixed(5)}, {row.original.longitude.toFixed(5)}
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
            href={`/admin/village-profile/map-points/${row.original.id}/edit`}
            aria-label={`Edit lokasi ${row.original.name}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.name}
          action={deleteVillageMapPoint}
          description="Titik peta dan foto lokasi akan dihapus. Berkas di Cloudinary ikut dibersihkan bila memungkinkan."
        />
      </div>
    ),
  },
];

export function VillageMapPointTable({
  data,
}: {
  data: VillageMapPointRow[];
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari nama lokasi..."
      emptyMessage="Belum ada titik peta. Tambahkan lokasi pertama."
    />
  );
}
