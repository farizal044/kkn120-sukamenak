"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { Role } from "@prisma/client";
import { Pencil } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { deleteUser } from "@/server/actions/user";

export type UserRow = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  createdAt: Date;
};

const columns: ColumnDef<UserRow>[] = [
  {
    accessorKey: "name",
    header: "Nama",
    cell: ({ row }) => (
      <span className="font-medium text-text-main">
        {row.original.name || "-"}
      </span>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">{row.original.email}</span>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={
          row.original.role === "SUPER_ADMIN"
            ? "border-brand-copper/30 bg-brand-copper/15 text-[#8a5f40]"
            : "border-slate-200 bg-slate-100 text-slate-600"
        }
      >
        {ROLE_LABELS[row.original.role]}
      </Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Dibuat",
    cell: ({ row }) => (
      <span className="text-sm text-text-muted">
        {formatDate(row.original.createdAt)}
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
            href={`/admin/users/${row.original.id}/edit`}
            aria-label={`Edit ${row.original.email}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.email}
          action={deleteUser}
          description="Akun akan dihapus permanen. Akun sendiri tidak dapat dihapus."
        />
      </div>
    ),
  },
];

export function UserTable({ data }: { data: UserRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari nama atau email..."
      emptyMessage="Belum ada user admin."
    />
  );
}
