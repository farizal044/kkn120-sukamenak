"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  MediaUpload,
  type UploadedMedia,
} from "@/components/admin/media-upload";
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
  pageAppearanceSchema,
  type PageAppearanceFormValues,
} from "@/lib/validations/page-appearance";
import {
  createPageAppearance,
  updatePageAppearance,
} from "@/server/actions/page-appearance";

type PageOption = {
  key: PageAppearanceFormValues["pageKey"];
  label: string;
  title: string;
  subtitle: string;
};

type PageAppearanceFormProps = {
  mode: "create" | "edit";
  defaultValues: PageAppearanceFormValues;
  pageOptions: PageOption[];
};

export function PageAppearanceForm({
  mode,
  defaultValues,
  pageOptions,
}: PageAppearanceFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<PageAppearanceFormValues>({
    resolver: zodResolver(pageAppearanceSchema),
    defaultValues,
  });
  const [uploaded, setUploaded] = useState<UploadedMedia | null>(
    defaultValues.backgroundUrl
      ? {
          secureUrl: defaultValues.backgroundUrl,
          cloudinaryId: defaultValues.backgroundCloudinaryId,
          type: "image",
        }
      : null,
  );

  function handleUploadChange(next: UploadedMedia | null) {
    setUploaded(next);
    form.setValue("backgroundUrl", next?.secureUrl ?? "", {
      shouldValidate: true,
    });
    form.setValue("backgroundCloudinaryId", next?.cloudinaryId ?? "", {
      shouldValidate: true,
    });
  }

  async function onSubmit(values: PageAppearanceFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      const result =
        mode === "create"
          ? await createPageAppearance(values)
          : await updatePageAppearance(defaultValues.pageKey, values);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      if (result.warning) {
        toast.warning(result.warning);
      } else {
        toast.success(result.message);
      }
      router.push("/admin/pages");
      router.refresh();
    } catch {
      toast.error("Gagal menyimpan pengaturan halaman. Silakan coba lagi.");
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  }

  const selectedPage = pageOptions.find(
    (option) => option.key === form.watch("pageKey"),
  );
  const configuredPage = pageOptions.find(
    (option) => option.key === defaultValues.pageKey,
  );
  const backgroundUrlError = form.getFieldState("backgroundUrl").error?.message;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={isSaving}
      >
        {mode === "create" ? (
          <FormField
            control={form.control}
            name="pageKey"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Menu halaman</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    const option = pageOptions.find(
                      (item) => item.key === value,
                    );
                    if (option) {
                      form.setValue("title", option.title, {
                        shouldValidate: true,
                      });
                      form.setValue("subtitle", option.subtitle, {
                        shouldValidate: true,
                      });
                    }
                  }}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih halaman publik" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {pageOptions.map((option) => (
                      <SelectItem key={option.key} value={option.key}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Pilih menu publik yang ingin disesuaikan.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : (
          <>
            <input
              type="hidden"
              {...form.register("pageKey")}
              value={defaultValues.pageKey}
            />
            <div className="space-y-2">
              <p className="text-sm font-medium">Menu halaman</p>
              <p className="rounded-md border bg-bg-secondary px-3 py-2 text-sm text-text-main">
                {configuredPage?.label ?? defaultValues.pageKey}
              </p>
            </div>
          </>
        )}

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Judul halaman</FormLabel>
              <FormControl>
                <Input placeholder={selectedPage?.title} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="subtitle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subjudul halaman</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder={selectedPage?.subtitle}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Teks singkat yang tampil di bawah judul halaman.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium">Gambar latar halaman</p>
          <MediaUpload
            value={uploaded}
            onChange={handleUploadChange}
            alt="Pratinjau gambar latar halaman"
            uploadEndpoint="/api/upload/page-background"
            imageOnly
            imageOnlyLabel="Pilih gambar latar halaman"
            onUploadingChange={setIsUploading}
          />
          {backgroundUrlError ? (
            <p className="text-sm text-destructive">
              {backgroundUrlError}
            </p>
          ) : null}
          <p className="text-xs text-text-muted">
            Gambar bersifat opsional. Jika dihapus, halaman kembali memakai
            tampilan latar bawaan.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/pages">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving || isUploading}>
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isUploading
              ? "Mengunggah..."
              : isSaving
                ? "Menyimpan..."
                : "Simpan Pengaturan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
