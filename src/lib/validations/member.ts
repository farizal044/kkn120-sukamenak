import { z } from "zod";

import {
  isCloudinaryUrl,
  isMemberPhotoCloudinaryId,
} from "@/lib/media";
import { isDeprecatedTeamMemberRole } from "@/lib/constants";

export const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .max(100, "Nama anggota maksimal 100 karakter"),
  role: z
    .string()
    .trim()
    .min(2, "Peran minimal 2 karakter")
    .max(100, "Peran maksimal 100 karakter")
    .refine((role) => !isDeprecatedTeamMemberRole(role), {
      message: "Pilih peran lain; Sekretaris dan Bendahara dikelola sebagai Steering committee.",
    }),
  photoUrl: z.union([
    z.literal(""),
    z
      .string()
      .trim()
      .url("Masukkan URL foto yang valid")
      .refine(isCloudinaryUrl, {
        message: "URL foto harus berasal dari Cloudinary.",
      }),
  ]),
  photoCloudinaryId: z
    .string()
    .trim()
    .refine(
      (id) => !id || isMemberPhotoCloudinaryId(id),
      "ID foto Cloudinary tidak valid.",
    ),
  published: z.boolean(),
}).superRefine((data, context) => {
  if (data.photoCloudinaryId && !data.photoUrl) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Foto harus memiliki URL Cloudinary.",
      path: ["photoUrl"],
    });
  }
});

export type MemberFormValues = z.infer<typeof memberSchema>;
