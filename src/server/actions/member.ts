"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import { memberSchema, type MemberFormValues } from "@/lib/validations/member";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

export async function createMember(
  input: MemberFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;

  await prisma.member.create({
    data: {
      name: data.name,
      role: data.role,
      photoUrl: data.photoUrl || null,
      published: data.published,
    },
  });

  revalidateContent("member");
  return { ok: true, message: "Anggota tim berhasil ditambahkan." };
}

export async function updateMember(
  id: string,
  input: MemberFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Anggota tim tidak ditemukan." };
  }

  const data = parsed.data;

  await prisma.member.update({
    where: { id },
    data: {
      name: data.name,
      role: data.role,
      photoUrl: data.photoUrl || null,
      published: data.published,
    },
  });

  revalidateContent("member");
  return { ok: true, message: "Anggota tim berhasil diperbarui." };
}

export async function deleteMember(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Anggota tim tidak ditemukan." };
  }

  await prisma.member.delete({ where: { id } });

  revalidateContent("member");
  return { ok: true, message: "Anggota tim berhasil dihapus." };
}
