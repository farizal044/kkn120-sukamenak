import { z } from "zod";

import {
  isCloudinaryUrl,
  isContentCoverCloudinaryId,
  isPageBackgroundCloudinaryId,
} from "@/lib/media";

export const coverImageFields = {
  coverUrl: z
    .string()
    .trim()
    .refine((value) => !value || isCloudinaryUrl(value), {
      message: "URL foto sampul tidak valid.",
    }),
  coverCloudinaryId: z
    .string()
    .trim()
    .refine((value) => !value || isContentCoverCloudinaryId(value), {
      message: "ID foto sampul tidak valid.",
    }),
};

export function validateCoverImage(
  values: { coverUrl: string; coverCloudinaryId: string },
  context: z.RefinementCtx,
) {
  if (Boolean(values.coverUrl) !== Boolean(values.coverCloudinaryId)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["coverUrl"],
      message: "Foto sampul belum selesai diunggah.",
    });
  }
}

export const pageBackgroundFields = {
  backgroundUrl: z
    .string()
    .trim()
    .refine((value) => !value || isCloudinaryUrl(value), {
      message: "URL gambar latar tidak valid.",
    }),
  backgroundCloudinaryId: z
    .string()
    .trim()
    .refine((value) => !value || isPageBackgroundCloudinaryId(value), {
      message: "ID gambar latar tidak valid.",
    }),
};

export function validatePageBackground(
  values: { backgroundUrl: string; backgroundCloudinaryId: string },
  context: z.RefinementCtx,
) {
  if (Boolean(values.backgroundUrl) !== Boolean(values.backgroundCloudinaryId)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["backgroundUrl"],
      message: "Gambar latar belum selesai diunggah.",
    });
  }
}
