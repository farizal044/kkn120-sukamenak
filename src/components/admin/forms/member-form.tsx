"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { TEAM_MEMBER_ROLE_OPTIONS } from "@/lib/constants";
import {
  memberSchema,
  type MemberFormValues,
} from "@/lib/validations/member";
import { createMember, updateMember } from "@/server/actions/member";

type MemberFormProps = {
  mode: "create" | "edit";
  memberId?: string;
  defaultValues?: MemberFormValues;
};

const emptyValues: MemberFormValues = {
  name: "",
  role: "",
  photoUrl: "",
  published: false,
};

export function MemberForm({ mode, memberId, defaultValues }: MemberFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: defaultValues ?? emptyValues,
  });

  async function onSubmit(values: MemberFormValues) {
    setIsSaving(true);
    try {
      let result;
      if (mode === "create") {
        result = await createMember(values);
      } else {
        if (!memberId) {
          toast.error("ID anggota tidak ditemukan.");
          return;
        }
        result = await updateMember(memberId, values);
      }

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push("/admin/members");
      router.refresh();
    } catch {
      toast.error("Gagal menyimpan anggota tim. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Anggota</FormLabel>
              <FormControl>
                <Input placeholder="Nama lengkap" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel id="member-role-label">Peran</FormLabel>
              <FormControl>
                <div
                  role="group"
                  aria-labelledby="member-role-label"
                  className="flex flex-wrap gap-2"
                >
                  {TEAM_MEMBER_ROLE_OPTIONS.map((role) => (
                    <Button
                      key={role}
                      type="button"
                      size="sm"
                      variant={field.value === role ? "default" : "outline"}
                      aria-pressed={field.value === role}
                      aria-invalid={fieldState.invalid}
                      onClick={() => field.onChange(role)}
                      className="min-h-11"
                    >
                      {role}
                    </Button>
                  ))}
                  {field.value &&
                  !TEAM_MEMBER_ROLE_OPTIONS.some(
                    (role) => role === field.value,
                  ) ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-pressed="true"
                      onClick={() => field.onChange(field.value)}
                      className="min-h-11"
                    >
                      {field.value} (peran sebelumnya)
                    </Button>
                  ) : null}
                </div>
              </FormControl>
              <FormDescription>
                Pilih peran anggota. Bendahara dan Sekretaris masuk ke filter
                Pimpinan pada halaman publik.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="photoUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL Foto (opsional)</FormLabel>
              <FormControl>
                <Input placeholder="https://res.cloudinary.com/..." {...field} />
              </FormControl>
              <FormDescription>
                Gunakan URL gambar yang dapat diakses publik.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="published"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Visibilitas</FormLabel>
              <Select
                value={field.value ? "true" : "false"}
                onValueChange={(value) => field.onChange(value === "true")}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih visibilitas" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="true">Tampilkan di halaman publik</SelectItem>
                  <SelectItem value="false">Sembunyikan dari publik</SelectItem>
                </SelectContent>
              </Select>
              <FormDescription>
                Hanya anggota berstatus tampil yang muncul di halaman Tim.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/members">Batal</Link>
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {mode === "create" ? "Simpan Anggota" : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
