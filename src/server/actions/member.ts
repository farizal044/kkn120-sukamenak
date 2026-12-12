"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import { deleteMemberPhotoAsset } from "@/lib/cloudinary";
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
      name: data.name || null,
      role: data.role,
      photoUrl: data.photoUrl || null,
      photoCloudinaryId: data.photoCloudinaryId || null,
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
      name: data.name || null,
      role: data.role,
      photoUrl: data.photoUrl || null,
      photoCloudinaryId: data.photoCloudinaryId || null,
      published: data.published,
    },
  });

  let warning: string | undefined;
  const nextPhotoId = data.photoCloudinaryId || null;
  if (
    existing.photoCloudinaryId &&
    existing.photoCloudinaryId !== nextPhotoId
  ) {
    try {
      await deleteMemberPhotoAsset(existing.photoCloudinaryId);
    } catch {
      console.error("Could not remove the previous team photo from Cloudinary.", {
        memberId: id,
        cloudinaryId: existing.photoCloudinaryId,
      });
      warning =
        "Perubahan tersimpan, tetapi foto lama belum terhapus dari Cloudinary.";
    }
  }

  revalidateContent("member");
  return {
    ok: true,
    message: "Anggota tim berhasil diperbarui.",
    warning,
  };
}

export async function deleteMember(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Anggota tim tidak ditemukan." };
  }

  await prisma.member.delete({ where: { id } });

  let warning: string | undefined;
  if (existing.photoCloudinaryId) {
    try {
      await deleteMemberPhotoAsset(existing.photoCloudinaryId);
    } catch {
      console.error("Could not remove the team photo from Cloudinary.", {
        memberId: id,
        cloudinaryId: existing.photoCloudinaryId,
      });
      warning =
        "Anggota terhapus, tetapi fotonya belum terhapus dari Cloudinary.";
    }
  }

  revalidateContent("member");
  return {
    ok: true,
    message: "Anggota tim berhasil dihapus.",
    warning,
  };
}
