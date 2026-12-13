import { z } from "zod";

const evidenceSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Label bukti minimal 2 karakter")
    .max(150, "Label bukti maksimal 150 karakter"),
  type: z
    .string()
    .trim()
    .min(1, "Tipe bukti wajib dipilih")
    .max(32, "Tipe bukti maksimal 32 karakter"),
  url: z
    .string()
    .trim()
    .url("URL bukti tidak valid")
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "URL bukti harus menggunakan HTTP atau HTTPS",
    }),
});

const uniqueIds = (ids: string[]) => new Set(ids).size === ids.length;

export const outcomeSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul hasil minimal 3 karakter")
      .max(150, "Judul hasil maksimal 150 karakter"),
    description: z
      .string()
      .trim()
      .min(20, "Deskripsi minimal 20 karakter")
      .max(5000, "Deskripsi maksimal 5000 karakter"),
    verified: z.boolean(),
    programIds: z
      .array(z.string().min(1))
      .refine(uniqueIds, "Program terkait tidak boleh dipilih berulang"),
    activityIds: z
      .array(z.string().min(1))
      .refine(uniqueIds, "Kegiatan terkait tidak boleh dipilih berulang"),
    evidence: z.array(evidenceSchema).max(20, "Maksimal 20 bukti pendukung"),
  })
  .superRefine((data, context) => {
    if (data.programIds.length === 0 && data.activityIds.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["programIds"],
        message: "Pilih minimal satu program kerja atau kegiatan terkait",
      });
    }
  });

export type OutcomeFormValues = z.infer<typeof outcomeSchema>;
