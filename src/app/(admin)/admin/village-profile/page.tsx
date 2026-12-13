import type { Metadata } from "next";

import { DeleteButton } from "@/components/admin/delete-button";
import { VillageProfileForm } from "@/components/admin/village/forms/village-profile-form";
import { FormShell } from "@/components/admin/form-shell";
import { Card, CardContent } from "@/components/ui/card";
import { toVillageProfileFormValues } from "@/lib/village";
import { deleteVillageProfile } from "@/server/actions/village";
import { getVillageProfile } from "@/server/queries/village";

export const metadata: Metadata = { title: "Profil Desa" };
export const dynamic = "force-dynamic";

export default async function AdminVillageProfilePage() {
  const profile = await getVillageProfile();

  return (
    <div className="space-y-6">
      <FormShell
        title="Profil Desa"
        description="Kelola identitas, wilayah, demografi, peta, serta kontak resmi desa. Lengkapi profil ini sebelum menambahkan statistik, potensi, dan konten lainnya."
        backHref="/admin"
      >
        <VillageProfileForm
          key={profile ? profile.updatedAt.toISOString() : "new"}
          hasProfile={Boolean(profile)}
          defaultValues={
            profile ? toVillageProfileFormValues(profile) : undefined
          }
        />
      </FormShell>

      {profile ? (
        <Card className="mx-auto max-w-3xl border-destructive/30">
          <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-text-main">Hapus profil desa</p>
              <p className="text-sm text-text-muted">
                Menghapus profil akan menghapus seluruh narasi, statistik,
                potensi, kelompok tani, titik peta, dan sumber data terkait.
              </p>
            </div>
            <DeleteButton
              id={profile.id}
              label="profil desa"
              action={deleteVillageProfile}
              withLabel
              description="Seluruh narasi, statistik, potensi, kelompok tani, titik peta, dan sumber data desa akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
