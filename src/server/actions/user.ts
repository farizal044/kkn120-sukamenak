"use server";

import bcrypt from "bcryptjs";

import { isUniqueConstraintError } from "@/lib/prisma-errors";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import {
  userCreateSchema,
  userUpdateSchema,
  type UserCreateFormValues,
  type UserUpdateFormValues,
} from "@/lib/validations/user";
import { requireSuperAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

export async function createUser(
  input: UserCreateFormValues,
): Promise<ActionResult> {
  await requireSuperAdmin();

  const parsed = userCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;
  const email = data.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, message: "Email sudah digunakan." };
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  try {
    await prisma.user.create({
      data: {
        name: data.name || null,
        email,
        passwordHash,
        role: data.role,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { ok: false, message: "Email sudah digunakan." };
    }
    throw error;
  }

  revalidateContent("user");
  return { ok: true, message: "User berhasil dibuat." };
}

export async function updateUser(
  id: string,
  input: UserUpdateFormValues,
): Promise<ActionResult> {
  await requireSuperAdmin();

  const parsed = userUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "User tidak ditemukan." };
  }

  const data = parsed.data;
  const email = data.email.toLowerCase();

  const duplicate = await prisma.user.findFirst({
    where: { email, NOT: { id } },
    select: { id: true },
  });
  if (duplicate) {
    return { ok: false, message: "Email sudah digunakan." };
  }

  try {
    await prisma.user.update({
      where: { id },
      data: {
        name: data.name || null,
        email,
        role: data.role,
        ...(data.password
          ? { passwordHash: await bcrypt.hash(data.password, 12) }
          : {}),
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { ok: false, message: "Email sudah digunakan." };
    }
    throw error;
  }

  revalidateContent("user");
  return { ok: true, message: "User berhasil diperbarui." };
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const session = await requireSuperAdmin();

  if (session.user.id === id) {
    return { ok: false, message: "Tidak dapat menghapus akun sendiri." };
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "User tidak ditemukan." };
  }

  await prisma.user.delete({ where: { id } });

  revalidateContent("user");
  return { ok: true, message: "User berhasil dihapus." };
}
