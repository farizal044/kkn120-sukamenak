"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { MediaUpload, type UploadedMedia } from "@/components/admin/media-upload";
import { LocationPicker } from "@/components/admin/village/location-picker";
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
  villageFarmerGroupSchema,
  type VillageFarmerGroupFormValues,
} from "@/lib/validations/village";
import {
  createVillageFarmerGroup,
  updateVillageFarmerGroup,
} from "@/server/actions/village";

const emptyValues: VillageFarmerGroupFormValues = {
  name: "",
  leader: "",
  memberCount: "",
  commodities: [],
  landAreaHectare: "",
  address: "",
  phone: "",
  latitude: "",
  longitude: "",
  imageUrl: "",
  imageCloudinaryId: "",
  order: "0",
  published: true,
};

type VillageFarmerGroupFormProps = {
  mode: "create" | "edit";
  groupId?: string;
  defaultValues?: VillageFarmerGroupFormValues;
};

export function VillageFarmerGroupForm({
  mode,
  groupId,
  defaultValues,
}: VillageFarmerGroupFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<VillageFarmerGroupFormValues>({
    resolver: zodResolver(villageFarmerGroupSchema),
    defaultValues: defaultValues ?? emptyValues,
  });
  const commodities = form.watch("commodities");
  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");

  async function onSubmit(values: VillageFarmerGroupFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      const result =
        mode === "create"
          ? await createVillageFarmerGroup(values)
          : groupId
            ? await updateVillageFarmerGroup(groupId, values)
            : { ok: false, message: "ID kelompok tani tidak ditemukan." };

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
      router.push("/admin/village-profile/farmer-groups");
    } catch {
      toast.error("Gagal menyimpan kelompok tani. Silakan coba lagi.");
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
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nama Kelompok</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Kelompok Tani Suka Makmur" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="leader"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ketua (opsional)</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="memberCount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Jumlah Anggota</FormLabel>
                <FormControl>
                  <Input type="number" min="0" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
        </div>

        <StringListField
          label="Komoditas"
          description="Komoditas yang dikelola kelompok tani."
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
            name="address"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Alamat (opsional)</FormLabel>
                <FormControl>
                  <Textarea rows={2} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telepon (opsional)</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Latitude (opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="-7.000000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Longitude (opsional)</FormLabel>
                <FormControl>
                  <Input placeholder="108.000000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <LocationPicker
          latitude={latitude}
          longitude={longitude}
          onChange={(nextLatitude, nextLongitude) => {
            form.setValue("latitude", nextLatitude, {
              shouldDirty: true,
              shouldValidate: true,
            });
            form.setValue("longitude", nextLongitude, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
          hint="Opsional. Klik peta untuk menandai lokasi kelompok tani."
        />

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
                <FormLabel>Foto Kelompok Tani (opsional)</FormLabel>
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
                    alt="Pratinjau foto kelompok tani"
                    uploadEndpoint="/api/upload/village?asset=farmer-group"
                    imageOnly
                    imageOnlyLabel="Pilih foto kelompok tani"
                    onUploadingChange={setIsImageUploading}
                    disabled={isSaving}
                  />
                </FormControl>
                <FormDescription>
                  Foto akan tampil pada kartu dan detail kelompok tani.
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
            <Link href="/admin/village-profile/farmer-groups">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {isSaving
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan Kelompok Tani"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
