"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { Role } from "@prisma/client";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { startNavigationFeedback } from "@/components/shared/navigation-feedback";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABELS } from "@/lib/constants";
import {
  createUserFormSchema,
  type UserFormValues,
} from "@/lib/validations/user";
import { createUser, updateUser } from "@/server/actions/user";

type UserFormProps = {
  mode: "create" | "edit";
  userId?: string;
  defaultValues?: UserFormValues;
};

export function UserForm({ mode, userId, defaultValues }: UserFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const submitLock = useRef(false);
  const schema = useMemo(() => createUserFormSchema(mode === "create"), [mode]);
  const form = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues:
      defaultValues ??
      ({
        name: "",
        email: "",
        password: "",
        role: "ADMIN",
      } satisfies UserFormValues),
  });

  async function onSubmit(values: UserFormValues) {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSaving(true);
    try {
      let result;
      if (mode === "create") {
        result = await createUser({
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
        });
      } else {
        if (!userId) {
          toast.error("ID user tidak ditemukan.");
          return;
        }
        result = await updateUser(userId, {
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
        });
      }

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      startNavigationFeedback();
      router.push("/admin/users");
    } catch {
      toast.error("Gagal menyimpan user. Silakan coba lagi.");
    } finally {
      submitLock.current = false;
      setIsSaving(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6"
        aria-busy={isSaving}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama (opsional)</FormLabel>
              <FormControl>
                <Input placeholder="Nama admin" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="admin@kkn120.local" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {mode === "create" ? "Password" : "Password Baru (opsional)"}
              </FormLabel>
              <FormControl>
                <Input
                  type="password"
                  autoComplete="new-password"
                  placeholder={
                    mode === "create"
                      ? "Minimal 8 karakter"
                      : "Kosongkan jika tidak diubah"
                  }
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Password disimpan sebagai hash bcrypt.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih role" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {(Object.keys(ROLE_LABELS) as Role[]).map((role) => (
                    <SelectItem key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                Hanya Super Admin yang dapat mengelola user.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/users">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSaving
              ? "Menyimpan..."
              : mode === "create"
                ? "Simpan User"
                : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
