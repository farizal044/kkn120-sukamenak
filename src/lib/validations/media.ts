import { z } from "zod";

export const mediaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul media minimal 3 karakter")
    .max(150, "Judul media maksimal 150 karakter"),
  type: z.enum(["image", "video"], {
    invalid_type_error: "Tipe media wajib dipilih",
  }),
  secureUrl: z.string().url("Upload media terlebih dahulu"),
  cloudinaryId: z.string().trim().optional(),
  alt: z
    .string()
    .trim()
    .min(5, "Teks alt minimal 5 karakter")
    .max(200, "Teks alt maksimal 200 karakter"),
  caption: z
    .string()
    .trim()
    .max(500, "Keterangan maksimal 500 karakter")
    .optional(),
  permissionStatus: z.enum(["APPROVED", "RESTRICTED"], {
    invalid_type_error: "Status izin wajib dipilih",
  }),
  programIds: z.array(z.string().min(1)),
  activityIds: z.array(z.string().min(1)),
});

export type MediaFormValues = z.infer<typeof mediaSchema>;
