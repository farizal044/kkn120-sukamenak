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
  FormDescription,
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
import { Textarea } from "@/components/ui/textarea";
import {
  villageSectionSchema,
  type VillageSectionFormValues,
} from "@/lib/validations/village";
import {
  createVillageSection,
  updateVillageSection,
} from "@/server/actions/village";

const emptyValues: VillageSectionFormValues = {
  title: "",
  content: "",
  order: "0",
  published: true,
};

type VillageSectionFormProps = {
  mode: "create" | "edit";
  sectionId?: string;
  defaultValues?: VillageSectionFormValues;
};

export function VillageSectionForm({
  mode,
  sectionId,
  defaultValues,
}: VillageSectionFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<VillageSectionFormValues>({
    resolver: zodResolver(villageSectionSchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  async function onSubmit(values: VillageSectionFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      const result =
        mode === "create"
          ? await createVillageSection(values)
          : sectionId
            ? await updateVillageSection(sectionId, values)
            : { ok: false, message: "ID narasi tidak ditemukan." };

      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      startNavigationFeedback();
      router.push("/admin/village-profile/sections");
    } catch {
      toast.error("Gagal menyimpan narasi profil. Silakan coba lagi.");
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
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Judul Narasi</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Sejarah Desa" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Isi Narasi</FormLabel>
              <FormControl>
                <Textarea
                  rows={8}
                  placeholder="Tuliskan narasi profil desa..."
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Gunakan baris baru untuk memisahkan paragraf.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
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
            <Link href="/admin/village-profile/sections">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isSaving
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan Narasi"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
