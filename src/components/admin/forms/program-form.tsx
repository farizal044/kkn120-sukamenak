"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  PROGRAM_STATUS_META,
  SECTOR_LABELS,
  SECTOR_OPTIONS,
} from "@/lib/constants";
import {
  programSchema,
  type ProgramFormValues,
} from "@/lib/validations/program";
import { createProgram, updateProgram } from "@/server/actions/program";

const emptyValues: ProgramFormValues = {
  name: "",
  sector: "PENDIDIKAN_KESENIAN_OLAHRAGA",
  description: "",
  objectives: [""],
  targetAudience: [""],
  status: "PLANNED",
  plannedDate: "",
  coverUrl: "",
  coverCloudinaryId: "",
};

type ProgramFormProps = {
  mode: "create" | "edit";
  programId?: string;
  defaultValues?: ProgramFormValues;
  returnPath?: string;
};

export function ProgramForm({
  mode,
  programId,
  defaultValues,
  returnPath = "/admin/programs",
}: ProgramFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<ProgramFormValues>({
    resolver: zodResolver(programSchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  const objectives = form.watch("objectives");
  const audiences = form.watch("targetAudience");

  function updateItem(list: string[], index: number, value: string) {
    return list.map((item, itemIndex) => (itemIndex === index ? value : item));
  }

  function removeItem(list: string[], index: number) {
    return list.filter((_, itemIndex) => itemIndex !== index);
  }

  async function onSubmit(values: ProgramFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      let result;
      if (mode === "create") {
        result = await createProgram(values);
      } else {
        if (!programId) {
          toast.error("ID program tidak ditemukan.");
          return;
        }
        result = await updateProgram(programId, values);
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
      router.push(returnPath);
    } catch {
      toast.error("Gagal menyimpan program kerja. Silakan coba lagi.");
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  }

  const objectivesError =
    form.formState.errors.objectives?.[0]?.message ??
    form.formState.errors.objectives?.root?.message;
  const audiencesError =
    form.formState.errors.targetAudience?.[0]?.message ??
    form.formState.errors.targetAudience?.root?.message;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={isSaving || isCoverUploading}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Program</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: Penyuluhan Kesehatan Lansia" {...field} />
              </FormControl>
              <FormDescription>
                Slug URL dibuat otomatis dari nama program.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="sector"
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
                    {SECTOR_OPTIONS.map((sector) => (
                      <SelectItem key={sector} value={sector}>
                        {SECTOR_LABELS[sector]}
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
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(PROGRAM_STATUS_META).map(([value, meta]) => (
                      <SelectItem key={value} value={value}>
                        {meta.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="plannedDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Rencana (opsional)</FormLabel>
              <FormControl>
                <Input type="date" {...field} value={field.value ?? ""} />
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
                <Textarea rows={5} placeholder="Jelaskan program kerja..." {...field} />
              </FormControl>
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
                    alt="Pratinjau foto sampul program"
                    uploadEndpoint="/api/upload/content-cover?type=program"
                    imageOnly
                    imageOnlyLabel="Pilih foto program"
                    onUploadingChange={setIsCoverUploading}
                    disabled={isSaving}
                  />
                </FormControl>
                <FormDescription>
                  Foto akan digunakan pada kartu dan latar halaman detail program.
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium">Tujuan Program</p>
            <p className="text-xs text-text-muted">
              Minimal satu tujuan. Tambahkan baris sesuai kebutuhan.
            </p>
          </div>
          <div className="space-y-2">
            {objectives.map((item, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder={`Tujuan ${index + 1}`}
                  value={item}
                  onChange={(event) =>
                    form.setValue(
                      "objectives",
                      updateItem(objectives, index, event.target.value),
                      { shouldDirty: true },
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    form.setValue("objectives", removeItem(objectives, index), {
                      shouldDirty: true,
                    })
                  }
                  disabled={objectives.length === 1}
                  aria-label={`Hapus tujuan ${index + 1}`}
                >
                  <Trash2 className="text-destructive" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
          {objectivesError ? (
            <p className="text-sm text-destructive">{objectivesError}</p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => form.setValue("objectives", [...objectives, ""], { shouldDirty: true })}
          >
            <Plus aria-hidden="true" />
            Tambah Tujuan
          </Button>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium">Sasaran Program</p>
            <p className="text-xs text-text-muted">
              Minimal satu sasaran penerima manfaat.
            </p>
          </div>
          <div className="space-y-2">
            {audiences.map((item, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder={`Sasaran ${index + 1}`}
                  value={item}
                  onChange={(event) =>
                    form.setValue(
                      "targetAudience",
                      updateItem(audiences, index, event.target.value),
                      { shouldDirty: true },
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    form.setValue("targetAudience", removeItem(audiences, index), {
                      shouldDirty: true,
                    })
                  }
                  disabled={audiences.length === 1}
                  aria-label={`Hapus sasaran ${index + 1}`}
                >
                  <Trash2 className="text-destructive" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
          {audiencesError ? (
            <p className="text-sm text-destructive">{audiencesError}</p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              form.setValue("targetAudience", [...audiences, ""], {
                shouldDirty: true,
              })
            }
          >
            <Plus aria-hidden="true" />
            Tambah Sasaran
          </Button>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href={returnPath}>Batal</Link>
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
                ? "Simpan Program"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
