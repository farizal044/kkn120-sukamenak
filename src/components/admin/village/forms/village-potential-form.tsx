"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { MediaUpload, type UploadedMedia } from "@/components/admin/media-upload";
import { StringListField } from "@/components/admin/village/string-list-field";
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
  VILLAGE_POTENTIAL_CATEGORY_LABELS,
  VILLAGE_POTENTIAL_CATEGORY_OPTIONS,
} from "@/lib/constants";
import {
  villagePotentialSchema,
  type VillagePotentialFormValues,
} from "@/lib/validations/village";
import {
  createVillagePotential,
  updateVillagePotential,
} from "@/server/actions/village";

const emptyValues: VillagePotentialFormValues = {
  title: "",
  category: "PERTANIAN",
  description: "",
  commodities: [],
  landAreaHectare: "",
  farmerCount: "",
  annualProduction: "",
  productionUnit: "",
  imageUrl: "",
  imageCloudinaryId: "",
  order: "0",
  published: true,
};

type VillagePotentialFormProps = {
  mode: "create" | "edit";
  potentialId?: string;
  defaultValues?: VillagePotentialFormValues;
};

export function VillagePotentialForm({
  mode,
  potentialId,
  defaultValues,
}: VillagePotentialFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<VillagePotentialFormValues>({
    resolver: zodResolver(villagePotentialSchema),
    defaultValues: defaultValues ?? emptyValues,
  });
  const commodities = form.watch("commodities");

  async function onSubmit(values: VillagePotentialFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      const result =
        mode === "create"
          ? await createVillagePotential(values)
          : potentialId
            ? await updateVillagePotential(potentialId, values)
            : { ok: false, message: "ID potensi tidak ditemukan." };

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
      router.push("/admin/village-profile/potentials");
    } catch {
      toast.error("Gagal menyimpan potensi desa. Silakan coba lagi.");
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
        aria-busy={isSaving || isImageUploading}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Judul Potensi</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Padi Sawah" {...field} />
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
                    {VILLAGE_POTENTIAL_CATEGORY_OPTIONS.map((category) => (
                      <SelectItem key={category} value={category}>
                        {VILLAGE_POTENTIAL_CATEGORY_LABELS[category]}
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Deskripsi</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Jelaskan potensi, kondisi lahan, dan manfaatnya..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <StringListField
          label="Komoditas"
          description="Tambahkan komoditas utama pada potensi ini."
          values={commodities}
          onChange={(next) =>
            form.setValue("commodities", next, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          placeholder="Komoditas"
          addLabel="Tambah Komoditas"
          disabled={isSaving}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="landAreaHectare"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Luas Lahan (ha)</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="0.001" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="farmerCount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Jumlah Petani</FormLabel>
                <FormControl>
                  <Input type="number" min="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="annualProduction"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Produksi Tahunan</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="0.001" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="productionUnit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Satuan Produksi</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: ton/tahun" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => {
            const imageId = form.watch("imageCloudinaryId");
            const uploaded: UploadedMedia | null =
              field.value && imageId
                ? { secureUrl: field.value, cloudinaryId: imageId, type: "image" }
                : null;

            return (
              <FormItem>
                <FormLabel>Foto Potensi (opsional)</FormLabel>
                <FormControl>
                  <MediaUpload
                    value={uploaded}
                    onChange={(next) => {
                      field.onChange(next?.secureUrl ?? "");
                      form.setValue(
                        "imageCloudinaryId",
                        next?.cloudinaryId ?? "",
                        { shouldDirty: true, shouldValidate: true },
                      );
                    }}
                    alt="Pratinjau foto potensi desa"
                    uploadEndpoint="/api/upload/village?asset=potential"
                    imageOnly
                    imageOnlyLabel="Pilih foto potensi"
                    onUploadingChange={setIsImageUploading}
                    disabled={isSaving}
                  />
                </FormControl>
                <FormDescription>
                  Foto akan tampil pada kartu potensi desa.
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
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
            <Link href="/admin/village-profile/potentials">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving || isImageUploading}>
            {isSaving || isImageUploading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isSaving
              ? "Menyimpan..."
              : isImageUploading
                ? "Menunggu foto..."
                : mode === "create"
                  ? "Simpan Potensi"
                  : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
