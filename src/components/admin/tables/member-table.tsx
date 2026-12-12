"use client";

import Link from "next/link";
import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteMember } from "@/server/actions/member";

export type MemberRow = {
  id: string;
  name: string | null;
  role: string;
  photoUrl: string | null;
  published: boolean;
};

function memberLabel(member: MemberRow) {
  return member.name?.trim() || `Foto ${member.role} (${member.id.slice(-6)})`;
}

const columns: ColumnDef<MemberRow>[] = [
  {
    id: "photo",
    header: "Foto",
    cell: ({ row }) =>
      row.original.photoUrl ? (
        <Image
          src={row.original.photoUrl}
          alt=""
          width={48}
          height={48}
          sizes="48px"
          className="size-12 rounded-full object-cover"
        />
      ) : (
        <span className="text-xs text-text-muted">Belum ada</span>
      ),
  },
  {
    accessorKey: "name",
    header: "Identitas Foto",
    cell: ({ row }) => (
      <span className="font-medium text-text-main">
        {memberLabel(row.original)}
      </span>
    ),
  },
  {
    accessorKey: "role",
    header: "Peran",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">{row.original.role}</span>
    ),
  },
  {
    accessorKey: "published",
    header: "Tampil di Publik",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={
          row.original.published
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-slate-200 bg-slate-100 text-slate-600"
        }
      >
        {row.original.published ? "Ya" : "Tidak"}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Aksi</span>,
    cell: ({ row }) => (
      <div className="flex justify-end gap-1">
        <Button asChild variant="ghost" size="icon">
          <Link
            href={`/admin/members/${row.original.id}/edit`}
            aria-label={`Edit ${memberLabel(row.original)}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={memberLabel(row.original)}
          action={deleteMember}
        />
      </div>
    ),
  },
];

export function MemberTable({ data }: { data: MemberRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari nama, identitas foto, atau peran..."
      emptyMessage="Belum ada anggota tim. Tambahkan anggota pertama."
    />
  );
}
