import { z } from "zod";

import { coverImageFields, validateCoverImage } from "@/lib/validations/cover-image";

export const programSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama program minimal 3 karakter")
    .max(150, "Nama program maksimal 150 karakter"),
  sector: z.enum(
    [
      "PENDIDIKAN_KESENIAN_OLAHRAGA",
      "KESEHATAN",
      "EKONOMI_UMKM",
      "TAMBAHAN",
      "INSIDENTAL",
    ],
    { invalid_type_error: "Kategori wajib dipilih" },
  ),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter")
    .max(5000, "Deskripsi maksimal 5000 karakter"),
  objectives: z
    .array(z.string().trim().min(3, "Tujuan minimal 3 karakter"))
    .min(1, "Minimal satu tujuan"),
  targetAudience: z
    .array(z.string().trim().min(3, "Sasaran minimal 3 karakter"))
    .min(1, "Minimal satu sasaran"),
  status: z.enum(["PLANNED", "ONGOING", "COMPLETED"], {
    invalid_type_error: "Status wajib dipilih",
  }),
  plannedDate: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), {
      message: "Tanggal rencana tidak valid",
    }),
  ...coverImageFields,
}).superRefine(validateCoverImage);

export type ProgramFormValues = z.infer<typeof programSchema>;
