"use client";

import Link from "next/link";
import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import type { PermissionStatus } from "@prisma/client";
import { Film, Pencil } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { PERMISSION_STATUS_META } from "@/lib/constants";
import { deleteMedia } from "@/server/actions/media";

export type MediaRow = {
  id: string;
  title: string;
  type: string;
  secureUrl: string;
  alt: string;
  permissionStatus: PermissionStatus;
  createdAt: Date;
};

const columns: ColumnDef<MediaRow>[] = [
  {
    id: "preview",
    header: "Pratinjau",
    cell: ({ row }) => (
      <div className="flex size-14 items-center justify-center overflow-hidden rounded-lg bg-muted">
        {row.original.type === "video" ? (
          <Film className="size-5 text-text-muted" aria-hidden="true" />
        ) : (
          <Image
            src={row.original.secureUrl}
            alt={row.original.alt}
            width={56}
            height={56}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    ),
  },
  {
    accessorKey: "title",
    header: "Judul",
    cell: ({ row }) => (
      <div className="min-w-[160px]">
        <p className="font-medium text-text-main">{row.original.title}</p>
        <p className="text-xs text-text-muted">{row.original.type}</p>
      </div>
    ),
  },
  {
    accessorKey: "alt",
    header: "Teks Alt",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">{row.original.alt}</span>
    ),
  },
  {
    accessorKey: "permissionStatus",
    header: "Status Privasi",
    cell: ({ row }) => {
      const meta = PERMISSION_STATUS_META[row.original.permissionStatus];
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
            href={`/admin/media/${row.original.id}/edit`}
            aria-label={`Edit ${row.original.title}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.title}
          action={deleteMedia}
          description="Data media dihapus dari database. Berkas asli di Cloudinary tidak dihapus."
        />
      </div>
    ),
  },
];

export function MediaTable({ data }: { data: MediaRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari judul media..."
      emptyMessage="Belum ada media. Unggah media pertama."
    />
  );
}
