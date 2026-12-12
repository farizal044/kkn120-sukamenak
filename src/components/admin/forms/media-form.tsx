"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { PermissionStatus } from "@prisma/client";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MultiSelect } from "@/components/admin/multi-select";
import {
  MediaUpload,
  type UploadedMedia,
} from "@/components/admin/media-upload";
import { PERMISSION_STATUS_META } from "@/lib/constants";
import { mediaSchema, type MediaFormValues } from "@/lib/validations/media";
import { createMedia, updateMedia } from "@/server/actions/media";

type Option = { id: string; label: string };

type MediaFormProps = {
  mode: "create" | "edit";
  mediaId?: string;
  defaultValues?: MediaFormValues;
  programOptions: Option[];
  activityOptions: Option[];
};

const emptyValues: MediaFormValues = {
  title: "",
  type: "image",
  secureUrl: "",
  cloudinaryId: "",
  alt: "",
  caption: "",
  permissionStatus: "RESTRICTED",
  programIds: [],
  activityIds: [],
};

export function MediaForm({
  mode,
  mediaId,
  defaultValues,
  programOptions,
  activityOptions,
}: MediaFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<MediaFormValues>({
    resolver: zodResolver(mediaSchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  const [uploaded, setUploaded] = useState<UploadedMedia | null>(
    defaultValues?.secureUrl
      ? {
          secureUrl: defaultValues.secureUrl,
          cloudinaryId: defaultValues.cloudinaryId ?? "",
          type: defaultValues.type,
        }
      : null,
  );

  function handleUploadChange(next: UploadedMedia | null) {
    setUploaded(next);
    if (next) {
      form.setValue("secureUrl", next.secureUrl, { shouldValidate: true });
      form.setValue("cloudinaryId", next.cloudinaryId);
      form.setValue("type", next.type, { shouldValidate: true });
    } else {
      form.setValue("secureUrl", "", { shouldValidate: true });
      form.setValue("cloudinaryId", "");
    }
  }

  async function onSubmit(values: MediaFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      let result;
      if (mode === "create") {
        result = await createMedia(values);
      } else {
        if (!mediaId) {
          toast.error("ID media tidak ditemukan.");
          return;
        }
        result = await updateMedia(mediaId, values);
      }

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      startNavigationFeedback();
      router.push("/admin/media");
    } catch {
      toast.error("Gagal menyimpan media. Silakan coba lagi.");
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  }

  const secureUrlError = form.formState.errors.secureUrl?.message;
  const permissionStatus = form.watch("permissionStatus");

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={isSaving}
      >
        <div className="space-y-2">
          <p className="text-sm font-medium">Berkas Media</p>
          <MediaUpload
            value={uploaded}
            onChange={handleUploadChange}
            alt={form.watch("alt") || "Pratinjau media"}
          />
          {secureUrlError ? (
            <p className="text-sm text-destructive">{secureUrlError}</p>
          ) : null}
          <p className="text-xs text-text-muted">
            Upload memakai signed upload Cloudinary. Secret API tidak pernah
            dikirim ke browser.
          </p>
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Judul Media</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Foto Kegiatan Posyandu" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipe Media</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih tipe" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="image">Gambar</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="permissionStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status Privasi</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(Object.keys(PERMISSION_STATUS_META) as PermissionStatus[]).map(
                      (status) => (
                        <SelectItem key={status} value={status}>
                          {PERMISSION_STATUS_META[status].label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {permissionStatus === "RESTRICTED" ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Media berstatus Dibatasi tidak akan dirender di halaman publik mana
            pun.
          </p>
        ) : (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            Media berstatus Disetujui akan tampil di halaman dokumentasi publik.
          </p>
        )}

        <FormField
          control={form.control}
          name="alt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Teks Alt</FormLabel>
              <FormControl>
                <Input
                  placeholder="Deskripsi singkat untuk aksesibilitas"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Wajib diisi. Digunakan sebagai atribut alt pada halaman publik.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="caption"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Keterangan (opsional)</FormLabel>
              <FormControl>
                <Textarea rows={2} placeholder="Keterangan tambahan..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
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
                emptyText="Belum ada program kerja."
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="activityIds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kegiatan Terkait (opsional)</FormLabel>
              <MultiSelect
                options={activityOptions}
                value={field.value}
                onChange={field.onChange}
                emptyText="Belum ada kegiatan."
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/media">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving || !uploaded}>
            {isSaving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSaving
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan Media"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
