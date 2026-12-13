import { z } from "zod";

import {
  PUBLIC_PAGE_KEYS,
  type PublicPageKey,
} from "@/content/page-appearance";
import {
  pageBackgroundFields,
  validatePageBackground,
} from "@/lib/validations/cover-image";

export const pageAppearanceSchema = z
  .object({
    pageKey: z.enum(PUBLIC_PAGE_KEYS as [PublicPageKey, ...PublicPageKey[]], {
      invalid_type_error: "Pilih halaman publik yang valid.",
    }),
    title: z
      .string()
      .trim()
      .min(3, "Judul halaman minimal 3 karakter.")
      .max(120, "Judul halaman maksimal 120 karakter."),
    subtitle: z
      .string()
      .trim()
      .min(5, "Subjudul halaman minimal 5 karakter.")
      .max(500, "Subjudul halaman maksimal 500 karakter."),
    ...pageBackgroundFields,
  })
  .superRefine(validatePageBackground);

export type PageAppearanceFormValues = z.infer<typeof pageAppearanceSchema>;
