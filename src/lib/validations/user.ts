import { z } from "zod";

const roleSchema = z.enum(["SUPER_ADMIN", "ADMIN"], {
  invalid_type_error: "Role wajib dipilih",
});

export const userCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .max(120, "Nama maksimal 120 karakter")
    .optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(100, "Password maksimal 100 karakter"),
  role: roleSchema,
});

export const userUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .max(120, "Nama maksimal 120 karakter")
    .optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .max(100, "Password maksimal 100 karakter")
    .optional()
    .refine((value) => !value || value.length >= 8, {
      message: "Password baru minimal 8 karakter",
    }),
  role: roleSchema,
});

export type UserCreateFormValues = z.infer<typeof userCreateSchema>;
export type UserUpdateFormValues = z.infer<typeof userUpdateSchema>;

/**
 * Schema khusus form client. Validasi create/update tetap dilakukan ulang oleh
 * Server Action memakai schema di atas.
 */
export function createUserFormSchema(isCreate: boolean) {
  return z.object({
    name: z
      .string()
      .trim()
      .max(120, "Nama maksimal 120 karakter")
      .optional(),
    email: z
      .string()
      .trim()
      .min(1, "Email wajib diisi")
      .email("Format email tidak valid"),
    password: z.string().superRefine((value, ctx) => {
      if (isCreate && value.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password minimal 8 karakter",
        });
      }
      if (!isCreate && value.length > 0 && value.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password baru minimal 8 karakter",
        });
      }
      if (value.length > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password maksimal 100 karakter",
        });
      }
    }),
    role: roleSchema,
  });
}

export type UserFormValues = z.infer<ReturnType<typeof createUserFormSchema>>;
