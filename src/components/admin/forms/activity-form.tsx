"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  MediaUpload,
  type UploadedMedia,
} from "@/components/admin/media-upload";
import { startNavigationFeedback } from "@/components/shared/navigation-feedback";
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
import { Textarea } from "@/components/ui/textarea";
import { MultiSelect } from "@/components/admin/multi-select";
import {
  activitySchema,
  type ActivityFormValues,
} from "@/lib/validations/activity";
import { createActivity, updateActivity } from "@/server/actions/activity";

type Option = { id: string; label: string };

type ActivityFormProps = {
  mode: "create" | "edit";
  activityId?: string;
  defaultValues?: ActivityFormValues;
  programOptions: Option[];
};

const emptyValues: ActivityFormValues = {
  title: "",
  date: "",
  category: "",
  description: "",
  location: "",
  socialMediaUrl: "",
  programIds: [],
  coverUrl: "",
  coverCloudinaryId: "",
};

export function ActivityForm({
  mode,
  activityId,
  defaultValues,
  programOptions,
}: ActivityFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  async function onSubmit(values: ActivityFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      let result;
      if (mode === "create") {
        result = await createActivity(values);
      } else {
        if (!activityId) {
          toast.error("ID kegiatan tidak ditemukan.");
          return;
        }
        result = await updateActivity(activityId, values);
      }

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      if (result.warning) {
        toast.warning(result.warning);
      } else {
        toast.success(result.message);
      }
      startNavigationFeedback();
      router.push("/admin/activities");
    } catch {
      toast.error("Gagal menyimpan kegiatan. Silakan coba lagi.");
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
        aria-busy={isSaving || isCoverUploading}
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Judul Kegiatan</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Gotong Royong Bersih Desa" {...field} />
              </FormControl>
              <FormDescription>
                Slug URL dibuat otomatis dari judul kegiatan.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tanggal</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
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
                <FormControl>
                  <Input placeholder="Contoh: Kesehatan" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lokasi (opsional)</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Balai Desa Sukamenak" {...field} />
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
              <FormLabel>Deskripsi</FormLabel>
              <FormControl>
                <Textarea rows={5} placeholder="Jelaskan kegiatan..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="socialMediaUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Link Instagram, YouTube, atau TikTok (opsional)</FormLabel>
              <FormControl>
                <Input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Video atau postingan yang didukung akan bisa diputar di halaman
                kegiatan. Tautan untuk membukanya di platform asli juga tersedia.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="coverUrl"
          render={({ field }) => {
            const coverId = form.watch("coverCloudinaryId");
            const uploadedCover: UploadedMedia | null =
              field.value && coverId
                ? { secureUrl: field.value, cloudinaryId: coverId, type: "image" }
                : null;

            return (
              <FormItem>
                <FormLabel>Foto Sampul (opsional)</FormLabel>
                <FormControl>
                  <MediaUpload
                    value={uploadedCover}
                    onChange={(uploaded) => {
                      field.onChange(uploaded?.secureUrl ?? "");
                      form.setValue(
                        "coverCloudinaryId",
                        uploaded?.cloudinaryId ?? "",
                        { shouldDirty: true, shouldValidate: true },
                      );
                    }}
                    alt="Pratinjau foto sampul kegiatan"
                    uploadEndpoint="/api/upload/content-cover?type=activity"
                    imageOnly
                    imageOnlyLabel="Pilih foto kegiatan"
                    onUploadingChange={setIsCoverUploading}
                    disabled={isSaving}
                  />
                </FormControl>
                <FormDescription>
                  Foto akan digunakan pada kartu dan latar halaman detail kegiatan.
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />

        <FormField
          control={form.control}
          name="programIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Program Terkait (opsional)</FormLabel>
              <MultiSelect
                options={programOptions}
                value={field.value}
                onChange={field.onChange}
                emptyText="Belum ada program kerja yang dapat dikaitkan."
              />
              <FormDescription>
                Kegiatan dapat dikaitkan ke lebih dari satu program.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/activities">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving || isCoverUploading}>
            {isSaving || isCoverUploading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isSaving
              ? "Menyimpan..."
              : isCoverUploading
                ? "Menunggu foto..."
              : mode === "create"
                ? "Simpan Kegiatan"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
