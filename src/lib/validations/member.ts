import { z } from "zod";

import { isCloudinaryUrl } from "@/lib/media";

export const memberSchema = z.object({
  role: z
    .string()
    .trim()
    .min(2, "Peran minimal 2 karakter")
    .max(100, "Peran maksimal 100 karakter"),
  photoUrl: z
    .string()
    .trim()
    .min(1, "URL foto wajib diisi")
    .url("Masukkan URL foto yang valid")
    .refine(isCloudinaryUrl, {
      message: "URL foto harus berasal dari Cloudinary.",
    }),
  published: z.boolean(),
});

export type MemberFormValues = z.infer<typeof memberSchema>;
