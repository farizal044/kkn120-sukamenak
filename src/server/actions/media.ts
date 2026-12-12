"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import { mediaSchema, type MediaFormValues } from "@/lib/validations/media";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

async function programSlugsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await prisma.program.findMany({
    where: { id: { in: ids } },
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
}

export async function createMedia(
  input: MediaFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = mediaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;

  await prisma.mediaItem.create({
    data: {
      title: data.title,
      type: data.type,
      secureUrl: data.secureUrl,
      cloudinaryId: data.cloudinaryId || null,
      alt: data.alt,
      caption: data.caption || null,
      permissionStatus: data.permissionStatus,
      programs: {
        connect: data.programIds.map((id) => ({ id })),
      },
      activities: {
        connect: data.activityIds.map((id) => ({ id })),
      },
    },
  });

  revalidateContent("media", {
    programSlugs: await programSlugsByIds(data.programIds),
  });
  return { ok: true, message: "Media berhasil disimpan." };
}

export async function updateMedia(
  id: string,
  input: MediaFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = mediaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.mediaItem.findUnique({
    where: { id },
    select: {
      id: true,
      programs: { select: { slug: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Media tidak ditemukan." };
  }

  const data = parsed.data;

  await prisma.mediaItem.update({
    where: { id },
    data: {
      title: data.title,
      type: data.type,
      secureUrl: data.secureUrl,
      cloudinaryId: data.cloudinaryId || null,
      alt: data.alt,
      caption: data.caption || null,
      permissionStatus: data.permissionStatus,
      programs: {
        set: data.programIds.map((programId) => ({ id: programId })),
      },
      activities: {
        set: data.activityIds.map((activityId) => ({ id: activityId })),
      },
    },
  });

  const slugs = new Set([
    ...existing.programs.map((program) => program.slug),
    ...(await programSlugsByIds(data.programIds)),
  ]);

  revalidateContent("media", { programSlugs: [...slugs] });
  return { ok: true, message: "Media berhasil diperbarui." };
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.mediaItem.findUnique({
    where: { id },
    select: {
      id: true,
      programs: { select: { slug: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Media tidak ditemukan." };
  }

  // D10: hanya menghapus row DB; aset Cloudinary tidak dihapus.
  await prisma.mediaItem.delete({ where: { id } });

  revalidateContent("media", {
    programSlugs: existing.programs.map((program) => program.slug),
  });
  return { ok: true, message: "Media berhasil dihapus dari database." };
}
