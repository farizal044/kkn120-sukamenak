import { z } from "zod";

import {
  isCloudinaryUrl,
  isVillageAssetCloudinaryId,
} from "@/lib/media";

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message);

const optionalHttpUrl = z.union([
  z.literal(""),
  z
    .string()
    .trim()
    .url("Masukkan URL yang valid")
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "URL harus diawali http:// atau https://",
    }),
]);

const optionalImageUrl = z.union([
  z.literal(""),
  z
    .string()
    .trim()
    .url("Masukkan URL gambar yang valid")
    .refine(isCloudinaryUrl, {
      message: "URL gambar harus berasal dari Cloudinary.",
    }),
]);

const optionalImageId = z
  .string()
  .trim()
  .refine(
    (value) => !value || isVillageAssetCloudinaryId(value),
    "ID aset Cloudinary tidak valid.",
  );

const optionalNumberString = (
  label: string,
  options: { min?: number; max?: number; integer?: boolean } = {},
) =>
  z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true;
      const number = Number(value);
      if (!Number.isFinite(number)) return false;
      if (options.integer && !Number.isInteger(number)) return false;
      if (options.min !== undefined && number < options.min) return false;
      if (options.max !== undefined && number > options.max) return false;
      return true;
    }, `${label} tidak valid`);

const requiredCoordinate = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi`)
    .refine((value) => {
      const number = Number(value);
      return Number.isFinite(number) && number >= min && number <= max;
    }, `${label} harus berupa angka antara ${min} dan ${max}`);

const optionalCoordinate = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true;
      const number = Number(value);
      return Number.isFinite(number) && number >= min && number <= max;
    }, `${label} harus berupa angka antara ${min} dan ${max}`);

const stringList = z
  .array(z.string().trim().max(200, "Item maksimal 200 karakter"))
  .max(50, "Maksimal 50 item");

const publishedField = z.boolean();
const orderField = z
  .string()
  .trim()
  .refine((value) => /^\d+$/.test(value), "Urutan harus berupa angka bulat.");

export const villageProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nama desa minimal 3 karakter")
      .max(150, "Nama desa maksimal 150 karakter"),
    tagline: optionalText(200, "Tagline maksimal 200 karakter"),
    summary: z
      .string()
      .trim()
      .min(20, "Ringkasan minimal 20 karakter")
      .max(5000, "Ringkasan maksimal 5000 karakter"),
    history: optionalText(20000, "Sejarah maksimal 20000 karakter"),
    vision: optionalText(5000, "Visi maksimal 5000 karakter"),
    mission: stringList,
    address: optionalText(500, "Alamat maksimal 500 karakter"),
    phone: optionalText(60, "Telepon maksimal 60 karakter"),
    email: z.union([z.literal(""), z.string().trim().email("Email tidak valid")]),
    instagramUrl: optionalHttpUrl,
    facebookUrl: optionalHttpUrl,
    youtubeUrl: optionalHttpUrl,
    areaHectare: optionalNumberString("Luas wilayah", {
      min: 0,
      max: 100000000,
    }),
    population: optionalNumberString("Jumlah penduduk", {
      min: 0,
      max: 100000000,
      integer: true,
    }),
    households: optionalNumberString("Jumlah KK", {
      min: 0,
      max: 100000000,
      integer: true,
    }),
    hamlets: stringList,
    rwCount: optionalNumberString("Jumlah RW", {
      min: 0,
      max: 10000,
      integer: true,
    }),
    rtCount: optionalNumberString("Jumlah RT", {
      min: 0,
      max: 10000,
      integer: true,
    }),
    boundaryNorth: optionalText(300, "Batas utara maksimal 300 karakter"),
    boundaryEast: optionalText(300, "Batas timur maksimal 300 karakter"),
    boundarySouth: optionalText(300, "Batas selatan maksimal 300 karakter"),
    boundaryWest: optionalText(300, "Batas barat maksimal 300 karakter"),
    latitude: optionalCoordinate("Latitude", -90, 90),
    longitude: optionalCoordinate("Longitude", -180, 180),
    defaultZoom: z
      .string()
      .trim()
      .refine((value) => {
        const zoom = Number(value);
        return Number.isInteger(zoom) && zoom >= 1 && zoom <= 19;
      }, "Zoom harus berupa angka 1 sampai 19."),
    coverUrl: optionalImageUrl,
    coverCloudinaryId: optionalImageId,
    sourceNotes: optionalText(5000, "Catatan sumber maksimal 5000 karakter"),
  })
  .superRefine((data, context) => {
    if (data.coverCloudinaryId && !data.coverUrl) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Foto sampul harus memiliki URL Cloudinary.",
        path: ["coverUrl"],
      });
    }
    if (Boolean(data.latitude) !== Boolean(data.longitude)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Latitude dan longitude harus diisi bersamaan.",
        path: ["latitude"],
      });
    }
  });

export type VillageProfileFormValues = z.infer<typeof villageProfileSchema>;

export const villageSectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul minimal 3 karakter")
    .max(150, "Judul maksimal 150 karakter"),
  content: z
    .string()
    .trim()
    .min(20, "Isi narasi minimal 20 karakter")
    .max(20000, "Isi narasi maksimal 20000 karakter"),
  order: orderField,
  published: publishedField,
});

export type VillageSectionFormValues = z.infer<typeof villageSectionSchema>;

export const villageStatisticSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Label minimal 2 karakter")
    .max(150, "Label maksimal 150 karakter"),
  value: z
    .string()
    .trim()
    .min(1, "Nilai wajib diisi")
    .max(100, "Nilai maksimal 100 karakter"),
  unit: optionalText(50, "Satuan maksimal 50 karakter"),
  category: z.enum([
    "UMUM",
    "KEPENDUDUKAN",
    "WILAYAH",
    "PERTANIAN",
    "EKONOMI",
    "SARANA",
  ]),
  order: orderField,
  published: publishedField,
});

export type VillageStatisticFormValues = z.infer<
  typeof villageStatisticSchema
>;

export const villagePotentialSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul potensi minimal 3 karakter")
      .max(150, "Judul potensi maksimal 150 karakter"),
    category: z.enum([
      "PERTANIAN",
      "PERKEBUNAN",
      "PETERNAKAN",
      "PERIKANAN",
      "UMKM",
      "WISATA",
      "SUMBER_DAYA_ALAM",
      "LAINNYA",
    ]),
    description: z
      .string()
      .trim()
      .min(20, "Deskripsi minimal 20 karakter")
      .max(5000, "Deskripsi maksimal 5000 karakter"),
    commodities: stringList,
    landAreaHectare: optionalNumberString("Luas lahan", {
      min: 0,
      max: 100000000,
    }),
    farmerCount: optionalNumberString("Jumlah petani", {
      min: 0,
      max: 100000000,
      integer: true,
    }),
    annualProduction: optionalNumberString("Produksi tahunan", {
      min: 0,
      max: 100000000,
    }),
    productionUnit: optionalText(50, "Satuan produksi maksimal 50 karakter"),
    imageUrl: optionalImageUrl,
    imageCloudinaryId: optionalImageId,
    order: orderField,
    published: publishedField,
  })
  .superRefine((data, context) => {
    if (data.imageCloudinaryId && !data.imageUrl) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Foto potensi harus memiliki URL Cloudinary.",
        path: ["imageUrl"],
      });
    }
  });

export type VillagePotentialFormValues = z.infer<
  typeof villagePotentialSchema
>;

export const villageFarmerGroupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nama kelompok minimal 3 karakter")
      .max(150, "Nama kelompok maksimal 150 karakter"),
    leader: optionalText(150, "Nama ketua maksimal 150 karakter"),
    memberCount: optionalNumberString("Jumlah anggota", {
      min: 0,
      max: 1000000,
      integer: true,
    }),
    commodities: stringList,
    landAreaHectare: optionalNumberString("Luas lahan", {
      min: 0,
      max: 100000000,
    }),
    address: optionalText(500, "Alamat maksimal 500 karakter"),
    phone: optionalText(60, "Telepon maksimal 60 karakter"),
    latitude: optionalCoordinate("Latitude", -90, 90),
    longitude: optionalCoordinate("Longitude", -180, 180),
    imageUrl: optionalImageUrl,
    imageCloudinaryId: optionalImageId,
    order: orderField,
    published: publishedField,
  })
  .superRefine((data, context) => {
    if (Boolean(data.latitude) !== Boolean(data.longitude)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Latitude dan longitude harus diisi bersamaan.",
        path: ["latitude"],
      });
    }
    if (data.imageCloudinaryId && !data.imageUrl) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Foto kelompok tani harus memiliki URL Cloudinary.",
        path: ["imageUrl"],
      });
    }
  });

export type VillageFarmerGroupFormValues = z.infer<
  typeof villageFarmerGroupSchema
>;

export const villageMapPointSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nama lokasi minimal 3 karakter")
      .max(150, "Nama lokasi maksimal 150 karakter"),
    category: z.enum([
      "KANTOR_DESA",
      "PENDIDIKAN",
      "KESEHATAN",
      "IBADAH",
      "PERTANIAN",
      "UMKM",
      "WISATA",
      "SARANA_UMUM",
      "LAINNYA",
    ]),
    description: optionalText(2000, "Deskripsi maksimal 2000 karakter"),
    address: optionalText(500, "Alamat maksimal 500 karakter"),
    latitude: requiredCoordinate("Latitude", -90, 90),
    longitude: requiredCoordinate("Longitude", -180, 180),
    imageUrl: optionalImageUrl,
    imageCloudinaryId: optionalImageId,
    order: orderField,
    published: publishedField,
  })
  .superRefine((data, context) => {
    if (data.imageCloudinaryId && !data.imageUrl) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Foto lokasi harus memiliki URL Cloudinary.",
        path: ["imageUrl"],
      });
    }
  });

export type VillageMapPointFormValues = z.infer<
  typeof villageMapPointSchema
>;

export const villageSourceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul sumber minimal 3 karakter")
    .max(200, "Judul sumber maksimal 200 karakter"),
  url: z
    .string()
    .trim()
    .url("Masukkan URL sumber yang valid")
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "URL sumber harus diawali http:// atau https://",
    }),
  publishedAt: optionalText(100, "Keterangan tanggal maksimal 100 karakter"),
  order: orderField,
  published: publishedField,
});

export type VillageSourceFormValues = z.infer<typeof villageSourceSchema>;
