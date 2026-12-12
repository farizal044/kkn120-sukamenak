import { z } from "zod";

export const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama anggota minimal 3 karakter")
    .max(120, "Nama anggota maksimal 120 karakter"),
  role: z
    .string()
    .trim()
    .min(2, "Peran minimal 2 karakter")
    .max(100, "Peran maksimal 100 karakter"),
  photoUrl: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^https?:\/\//.test(value), {
      message: "URL foto harus diawali http:// atau https://",
    }),
  published: z.boolean(),
});

export type MemberFormValues = z.infer<typeof memberSchema>;
