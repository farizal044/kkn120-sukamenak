"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";

import { DataTable } from "@/components/admin/data-table";
import { DeleteButton } from "@/components/admin/delete-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { deleteOutcome } from "@/server/actions/outcome";

export type OutcomeRow = {
  id: string;
  title: string;
  verified: boolean;
  programs: { name: string }[];
  activities: { title: string }[];
};

const columns: ColumnDef<OutcomeRow>[] = [
  {
    accessorKey: "title",
    header: "Hasil & Dampak",
    cell: ({ row }) => (
      <p className="min-w-[180px] font-medium text-text-main">
        {row.original.title}
      </p>
    ),
  },
  {
    id: "related",
    accessorFn: (row) =>
      [
        ...row.programs.map((program) => program.name),
        ...row.activities.map((activity) => activity.title),
      ].join(" "),
    header: "Program / Kegiatan",
    cell: ({ row }) => {
      const related = [
        ...row.original.programs.map((program) => program.name),
        ...row.original.activities.map((activity) => activity.title),
      ];
      return (
        <span className="text-sm text-text-muted">
          {related.length > 0 ? related.join(", ") : "-"}
        </span>
      );
    },
  },
  {
    accessorKey: "verified",
    header: "Verifikasi",
    cell: ({ row }) =>
      row.original.verified ? (
        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
          Terverifikasi
        </Badge>
      ) : (
        <Badge variant="outline" className="text-text-muted">
          Belum diverifikasi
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
            href={`/admin/outcomes/${row.original.id}/edit`}
            aria-label={`Edit ${row.original.title}`}
          >
            <Pencil aria-hidden="true" />
          </Link>
        </Button>
        <DeleteButton
          id={row.original.id}
          label={row.original.title}
          action={deleteOutcome}
        />
      </div>
    ),
  },
];

export function OutcomeTable({ data }: { data: OutcomeRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchPlaceholder="Cari hasil, program, atau kegiatan..."
      emptyMessage="Belum ada hasil & dampak. Tambahkan data pertama."
    />
  );
}
