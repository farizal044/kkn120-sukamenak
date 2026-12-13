"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

import { MediaUpload, type UploadedMedia } from "@/components/admin/media-upload";
import { VillageFormSection } from "@/components/admin/village/form-section";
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
import { Textarea } from "@/components/ui/textarea";
import {
  villageProfileSchema,
  type VillageProfileFormValues,
} from "@/lib/validations/village";
import { upsertVillageProfile } from "@/server/actions/village";

type VillageProfileFormProps = {
  defaultValues?: VillageProfileFormValues;
  hasProfile: boolean;
};

const emptyValues: VillageProfileFormValues = {
  name: "",
  tagline: "",
  summary: "",
  history: "",
  vision: "",
  mission: [],
  address: "",
  phone: "",
  email: "",
  instagramUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
  areaHectare: "",
  population: "",
  households: "",
  hamlets: [],
  rwCount: "",
  rtCount: "",
  boundaryNorth: "",
  boundaryEast: "",
  boundarySouth: "",
  boundaryWest: "",
  latitude: "",
  longitude: "",
  defaultZoom: "13",
  coverUrl: "",
  coverCloudinaryId: "",
  sourceNotes: "",
};

export function VillageProfileForm({
  defaultValues,
  hasProfile,
}: VillageProfileFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const submitLock = useRef(false);
  const form = useForm<VillageProfileFormValues>({
    resolver: zodResolver(villageProfileSchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  const mission = form.watch("mission");
  const hamlets = form.watch("hamlets");
  const latitude = form.watch("latitude");
  const longitude = form.watch("longitude");
  const defaultZoom = form.watch("defaultZoom");

  async function onSubmit(values: VillageProfileFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      const result = await upsertVillageProfile(values);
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
      router.refresh();
    } catch {
      toast.error("Gagal menyimpan profil desa. Silakan coba lagi.");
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
        <VillageFormSection
          title="Identitas & Ringkasan"
          description="Informasi utama yang tampil di bagian atas halaman profil desa."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Desa</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: Desa Sukamenak" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tagline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tagline (opsional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Contoh: Desa agraris yang tumbuh bersama"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="summary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ringkasan Desa</FormLabel>
                <FormControl>
                  <Textarea
                    rows={4}
                    placeholder="Ringkasan singkat mengenai desa..."
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Ringkasan ini juga digunakan pada bagian Tentang di Beranda.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="history"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sejarah (opsional)</FormLabel>
                <FormControl>
                  <Textarea rows={4} placeholder="Sejarah desa..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <StringListField
            label="Misi Desa"
            description="Tambahkan poin misi desa. Kosongkan jika belum tersedia."
            values={mission}
            onChange={(next) =>
              form.setValue("mission", next, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            placeholder="Misi"
            addLabel="Tambah Misi"
            disabled={isSaving}
          />
          <FormField
            control={form.control}
            name="vision"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visi (opsional)</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="Visi desa..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </VillageFormSection>

        <VillageFormSection
          title="Wilayah & Demografi"
          description="Data ini ditampilkan sebagai statistik ringkas. Isi bila sudah terverifikasi."
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField
              control={form.control}
              name="areaHectare"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Luas Wilayah (ha)</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" step="0.001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="population"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jumlah Penduduk</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="households"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jumlah KK</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rwCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jumlah RW</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rtCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jumlah RT</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <StringListField
            label="Dusun"
            description="Daftar dusun yang ada di desa."
            values={hamlets}
            onChange={(next) =>
              form.setValue("hamlets", next, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            placeholder="Nama dusun"
            addLabel="Tambah Dusun"
            disabled={isSaving}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="boundaryNorth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Batas Utara</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="boundaryEast"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Batas Timur</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="boundarySouth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Batas Selatan</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="boundaryWest"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Batas Barat</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </VillageFormSection>

        <VillageFormSection
          title="Peta & Koordinat"
          description="Koordinat pusat digunakan sebagai titik awal peta desa."
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="latitude"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Latitude</FormLabel>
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
                  <FormLabel>Longitude</FormLabel>
                  <FormControl>
                    <Input placeholder="108.000000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="defaultZoom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Zoom Awal</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" max="19" {...field} />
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
            zoom={Number(defaultZoom) || 13}
          />
        </VillageFormSection>

        <VillageFormSection
          title="Kontak & Media Sosial"
          description="Kanal resmi desa yang dapat ditampilkan pada halaman profil."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Alamat Kantor Desa</FormLabel>
                  <FormControl>
                    <Input {...field} />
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
                  <FormLabel>Telepon</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="instagramUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instagram</FormLabel>
                  <FormControl>
                    <Input placeholder="https://instagram.com/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="facebookUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facebook</FormLabel>
                  <FormControl>
                    <Input placeholder="https://facebook.com/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="youtubeUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>YouTube</FormLabel>
                  <FormControl>
                    <Input placeholder="https://youtube.com/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </VillageFormSection>

        <VillageFormSection
          title="Foto Sampul & Sumber"
          description="Foto sampul tampil pada kartu identitas desa."
        >
          <FormField
            control={form.control}
            name="coverUrl"
            render={({ field }) => {
              const coverId = form.watch("coverCloudinaryId");
              const uploaded: UploadedMedia | null =
                field.value && coverId
                  ? { secureUrl: field.value, cloudinaryId: coverId, type: "image" }
                  : null;

              return (
                <FormItem>
                  <FormLabel>Foto Sampul (opsional)</FormLabel>
                  <FormControl>
                    <MediaUpload
                      value={uploaded}
                      onChange={(next) => {
                        field.onChange(next?.secureUrl ?? "");
                        form.setValue(
                          "coverCloudinaryId",
                          next?.cloudinaryId ?? "",
                          { shouldDirty: true, shouldValidate: true },
                        );
                      }}
                      alt="Pratinjau foto sampul desa"
                      uploadEndpoint="/api/upload/village?asset=cover"
                      imageOnly
                      imageOnlyLabel="Pilih foto desa"
                      onUploadingChange={setIsCoverUploading}
                      disabled={isSaving}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="sourceNotes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Catatan Sumber (opsional)</FormLabel>
                <FormControl>
                  <Textarea
                    rows={3}
                    placeholder="Catatan mengenai tahun data, verifikasi, atau keterbatasan sumber..."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </VillageFormSection>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="submit" disabled={isSaving || isCoverUploading}>
            {isSaving || isCoverUploading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {isSaving
              ? "Menyimpan..."
              : isCoverUploading
                ? "Menunggu foto..."
                : hasProfile
                  ? "Simpan Perubahan"
                  : "Buat Profil Desa"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
