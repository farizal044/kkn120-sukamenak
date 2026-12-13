import { z } from "zod";

import { isSupportedSocialMediaUrl } from "@/lib/social-media";
import { coverImageFields, validateCoverImage } from "@/lib/validations/cover-image";

export const activitySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul kegiatan minimal 3 karakter")
    .max(150, "Judul kegiatan maksimal 150 karakter"),
  date: z
    .string()
    .trim()
    .min(1, "Tanggal wajib diisi")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "Tanggal tidak valid",
    }),
  category: z
    .string()
    .trim()
    .min(2, "Kategori minimal 2 karakter")
    .max(80, "Kategori maksimal 80 karakter"),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter")
    .max(5000, "Deskripsi maksimal 5000 karakter"),
  location: z
    .string()
    .trim()
    .max(150, "Lokasi maksimal 150 karakter")
    .optional(),
  socialMediaUrl: z
    .string()
    .trim()
    .refine((value) => !value || isSupportedSocialMediaUrl(value), {
      message: "Gunakan URL Instagram, YouTube, atau TikTok yang valid.",
    })
    .optional(),
  programIds: z.array(z.string().min(1)),
  ...coverImageFields,
}).superRefine(validateCoverImage);

export type ActivityFormValues = z.infer<typeof activitySchema>;
