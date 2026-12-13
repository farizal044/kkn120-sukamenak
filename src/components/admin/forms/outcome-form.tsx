"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { MultiSelect } from "@/components/admin/multi-select";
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
  outcomeSchema,
  type OutcomeFormValues,
} from "@/lib/validations/outcome";
import { createOutcome, updateOutcome } from "@/server/actions/outcome";

type Option = { id: string; label: string };

type OutcomeFormProps = {
  mode: "create" | "edit";
  outcomeId?: string;
  defaultValues?: OutcomeFormValues;
  programOptions: Option[];
  activityOptions: Option[];
};

const emptyValues: OutcomeFormValues = {
  title: "",
  description: "",
  verified: false,
  programIds: [],
  activityIds: [],
  evidence: [],
};

function isStandardEvidenceType(value: string) {
  return value === "image" || value === "document" || value === "link";
}

export function OutcomeForm({
  mode,
  outcomeId,
  defaultValues,
  programOptions,
  activityOptions,
}: OutcomeFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<OutcomeFormValues>({
    resolver: zodResolver(outcomeSchema),
    defaultValues: defaultValues ?? emptyValues,
  });
  const evidenceFields = useFieldArray({
    control: form.control,
    name: "evidence",
  });

  async function onSubmit(values: OutcomeFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      let result;
      if (mode === "create") {
        result = await createOutcome(values);
      } else {
        if (!outcomeId) {
          toast.error("ID hasil & dampak tidak ditemukan.");
          return;
        }
        result = await updateOutcome(outcomeId, values);
      }

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      startNavigationFeedback();
      router.push("/admin/outcomes");
    } catch {
      toast.error("Gagal menyimpan hasil & dampak. Silakan coba lagi.");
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
              <FormLabel>Judul Hasil & Dampak</FormLabel>
              <FormControl>
                <Input
                  placeholder="Contoh: Peningkatan pemahaman kesehatan warga"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Deskripsi Hasil</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Jelaskan hasil atau dampak yang telah dicapai..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="verified"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status Verifikasi</FormLabel>
              <Select
                value={field.value ? "verified" : "unverified"}
                onValueChange={(value) => field.onChange(value === "verified")}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status verifikasi" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="unverified">Belum diverifikasi</SelectItem>
                  <SelectItem value="verified">Terverifikasi</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Hanya hasil terverifikasi yang ditampilkan kepada publik.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="programIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Program Kerja Terkait</FormLabel>
              <MultiSelect
                options={programOptions}
                value={field.value}
                onChange={field.onChange}
                emptyText="Belum ada program kerja yang dapat dipilih."
              />
              <FormDescription>
                Hasil akan tampil pada halaman detail program yang dipilih.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="activityIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kegiatan Terkait</FormLabel>
              <MultiSelect
                options={activityOptions}
                value={field.value}
                onChange={field.onChange}
                emptyText="Belum ada kegiatan yang dapat dipilih."
              />
              <FormDescription>
                Pilih setidaknya satu program kerja atau kegiatan terkait.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <section className="space-y-4 rounded-xl border p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-medium text-text-main">Bukti Pendukung</h2>
              <p className="text-sm text-text-muted">
                Tambahkan tautan gambar, dokumen, atau sumber terkait.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                evidenceFields.append({ label: "", type: "link", url: "" })
              }
              disabled={evidenceFields.fields.length >= 20 || isSaving}
            >
              <Plus aria-hidden="true" />
              Tambah Bukti
            </Button>
          </div>

          {evidenceFields.fields.length === 0 ? (
            <p className="text-sm text-text-muted">
              Belum ada bukti pendukung. Bagian ini opsional.
            </p>
          ) : (
            <div className="space-y-4">
              {evidenceFields.fields.map((item, index) => (
                <div
                  key={item.id}
                  className="grid gap-4 rounded-lg bg-bg-secondary p-4 sm:grid-cols-2"
                >
                  <FormField
                    control={form.control}
                    name={`evidence.${index}.label`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nama Bukti</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Contoh: Dokumentasi kegiatan"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`evidence.${index}.type`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipe Bukti</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih tipe bukti" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {!isStandardEvidenceType(field.value) ? (
                              <SelectItem value={field.value}>
                                {field.value} (tipe saat ini)
                              </SelectItem>
                            ) : null}
                            <SelectItem value="image">Gambar</SelectItem>
                            <SelectItem value="document">Dokumen</SelectItem>
                            <SelectItem value="link">Tautan</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`evidence.${index}.url`}
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>URL Bukti</FormLabel>
                        <FormControl>
                          <Input
                            type="url"
                            placeholder="https://..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="sm:col-span-2 sm:flex sm:justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => evidenceFields.remove(index)}
                      disabled={isSaving}
                      aria-label={`Hapus bukti ${index + 1}`}
                    >
                      <Trash2 aria-hidden="true" />
                      Hapus Bukti
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/outcomes">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isSaving
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan Hasil & Dampak"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
