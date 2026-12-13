import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { OutcomeTable } from "@/components/admin/tables/outcome-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getAdminOutcomes } from "@/server/queries/admin";

export const metadata: Metadata = { title: "Hasil & Dampak" };
export const dynamic = "force-dynamic";

export default async function AdminOutcomesPage() {
  const outcomes = await getAdminOutcomes();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hasil & Dampak"
        description="Kelola hasil, status verifikasi, bukti, serta program dan kegiatan terkait."
        action={
          <Button asChild>
            <Link href="/admin/outcomes/new">
              <Plus aria-hidden="true" />
              Tambah Hasil
            </Link>
          </Button>
        }
      />
      <OutcomeTable data={outcomes} />
    </div>
  );
}
