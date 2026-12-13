"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { startNavigationFeedback } from "@/components/shared/navigation-feedback";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  VILLAGE_STATISTIC_CATEGORY_LABELS,
  VILLAGE_STATISTIC_CATEGORY_OPTIONS,
} from "@/lib/constants";
import {
  villageStatisticSchema,
  type VillageStatisticFormValues,
} from "@/lib/validations/village";
import {
  createVillageStatistic,
  updateVillageStatistic,
} from "@/server/actions/village";

const emptyValues: VillageStatisticFormValues = {
  label: "",
  value: "",
  unit: "",
  category: "UMUM",
  order: "0",
  published: true,
};

type VillageStatisticFormProps = {
  mode: "create" | "edit";
  statisticId?: string;
  defaultValues?: VillageStatisticFormValues;
};

export function VillageStatisticForm({
  mode,
  statisticId,
  defaultValues,
}: VillageStatisticFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<VillageStatisticFormValues>({
    resolver: zodResolver(villageStatisticSchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  async function onSubmit(values: VillageStatisticFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      const result =
        mode === "create"
          ? await createVillageStatistic(values)
          : statisticId
            ? await updateVillageStatistic(statisticId, values)
            : { ok: false, message: "ID statistik tidak ditemukan." };

      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      startNavigationFeedback();
      router.push("/admin/village-profile/statistics");
    } catch {
      toast.error("Gagal menyimpan statistik desa. Silakan coba lagi.");
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={isSaving}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="label"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Label Statistik</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Luas Wilayah" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kategori</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {VILLAGE_STATISTIC_CATEGORY_OPTIONS.map((category) => (
                      <SelectItem key={category} value={category}>
                        {VILLAGE_STATISTIC_CATEGORY_LABELS[category]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nilai</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: 188,675" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Satuan (opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: ha, jiwa, RW" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="order"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Urutan Tampil</FormLabel>
                <FormControl>
                  <Input type="number" min="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="published"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visibilitas</FormLabel>
                <Select
                  value={field.value ? "true" : "false"}
                  onValueChange={(value) => field.onChange(value === "true")}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih visibilitas" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="true">Tampilkan di publik</SelectItem>
                    <SelectItem value="false">Sembunyikan dari publik</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/village-profile/statistics">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isSaving
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan Statistik"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
