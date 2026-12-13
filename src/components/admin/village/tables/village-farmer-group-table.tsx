"use client";

import Link from "next/link";
import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, UsersRound } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLISHED_STATUS_META } from "@/lib/constants";
import { deleteVillageFarmerGroup } from "@/server/actions/village";

export type VillageFarmerGroupRow = {
  id: string;
  name: string;
  leader: string | null;
  memberCount: number | null;
  commodities: string[];
  landAreaHectare: number | null;
  imageUrl: string | null;
  published: boolean;
  order: number;
};

const columns: ColumnDef<VillageFarmerGroupRow>[] = [
  {
    accessorKey: "name",
    header: "Kelompok Tani",
    cell: ({ row }) => (
      <div className="flex min-w-[180px] items-center gap-3">
        {row.original.imageUrl ? (
          <Image
            src={row.original.imageUrl}
            alt={`Foto ${row.original.name}`}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-md object-cover"
          />
        ) : (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-secondary text-text-muted">
            <UsersRound className="size-4" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium text-text-main">
            {row.original.name}
          </p>
          <p className="text-xs text-text-muted">
            {row.original.leader
              ? `Ketua: ${row.original.leader}`
              : "Ketua belum diisi"}
          </p>
        </div>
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
    accessorKey: "memberCount",
    header: "Anggota",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {row.original.memberCount !== null
          ? row.original.memberCount.toLocaleString("id-ID")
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
            href={`/admin/village-profile/farmer-groups/${row.original.id}/edit`}
            aria-label={`Edit kelompok ${row.original.name}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.name}
          action={deleteVillageFarmerGroup}
        />
      </div>
    ),
  },
];

export function VillageFarmerGroupTable({
  data,
}: {
  data: VillageFarmerGroupRow[];
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari kelompok tani..."
      emptyMessage="Belum ada kelompok tani. Tambahkan kelompok pertama."
    />
  );
}
