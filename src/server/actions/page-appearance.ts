"use server";

import { prisma } from "@/lib/prisma";
import {
  deletePageBackgroundAsset,
} from "@/lib/cloudinary";
import { isUniqueConstraintError } from "@/lib/prisma-errors";
import type { ActionResult } from "@/lib/types";
import { isPublicPageKey } from "@/content/page-appearance";
import {
  pageAppearanceSchema,
  type PageAppearanceFormValues,
} from "@/lib/validations/page-appearance";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

function getBackgroundCleanupWarning(error: unknown): string {
  const message =
    error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
  return `Pengaturan tersimpan, tetapi gambar lama belum terhapus dari Cloudinary: ${message}`;
}

export async function createPageAppearance(
  input: PageAppearanceFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = pageAppearanceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;
  const existing = await prisma.pageAppearance.findUnique({
    where: { pageKey: data.pageKey },
    select: { pageKey: true },
  });
  if (existing) {
    return {
      ok: false,
      message: "Halaman tersebut sudah memiliki pengaturan.",
    };
  }

  try {
    await prisma.pageAppearance.create({
      data: {
        ...data,
        backgroundUrl: data.backgroundUrl || null,
        backgroundCloudinaryId: data.backgroundCloudinaryId || null,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        ok: false,
        message: "Halaman tersebut sudah memiliki pengaturan.",
      };
    }
    throw error;
  }

  revalidateContent("page");
  return { ok: true, message: "Pengaturan halaman berhasil disimpan." };
}

export async function updatePageAppearance(
  pageKey: string,
  input: PageAppearanceFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  if (!isPublicPageKey(pageKey)) {
    return { ok: false, message: "Halaman tidak valid." };
  }

  const parsed = pageAppearanceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;
  if (data.pageKey !== pageKey) {
    return { ok: false, message: "Halaman tidak cocok dengan pengaturan." };
  }

  const existing = await prisma.pageAppearance.findUnique({
    where: { pageKey },
  });
  if (!existing) {
    return { ok: false, message: "Pengaturan halaman tidak ditemukan." };
  }

  await prisma.pageAppearance.update({
    where: { pageKey },
    data: {
      title: data.title,
      subtitle: data.subtitle,
      backgroundUrl: data.backgroundUrl || null,
      backgroundCloudinaryId: data.backgroundCloudinaryId || null,
    },
  });

  revalidateContent("page");
  if (
    existing.backgroundCloudinaryId &&
    existing.backgroundCloudinaryId !== data.backgroundCloudinaryId
  ) {
    try {
      await deletePageBackgroundAsset(existing.backgroundCloudinaryId);
    } catch (error) {
      return {
        ok: true,
        message: "Pengaturan halaman berhasil diperbarui.",
        warning: getBackgroundCleanupWarning(error),
      };
    }
  }

  return { ok: true, message: "Pengaturan halaman berhasil diperbarui." };
}

export async function deletePageAppearance(
  pageKey: string,
): Promise<ActionResult> {
  await requireAdmin();

  if (!isPublicPageKey(pageKey)) {
    return { ok: false, message: "Halaman tidak valid." };
  }

  const existing = await prisma.pageAppearance.findUnique({
    where: { pageKey },
  });
  if (!existing) {
    return { ok: false, message: "Pengaturan halaman tidak ditemukan." };
  }

  await prisma.pageAppearance.delete({ where: { pageKey } });
  revalidateContent("page");

  if (existing.backgroundCloudinaryId) {
    try {
      await deletePageBackgroundAsset(existing.backgroundCloudinaryId);
    } catch (error) {
      return {
        ok: true,
        message: "Pengaturan dihapus; halaman kembali ke tampilan bawaan.",
        warning: getBackgroundCleanupWarning(error),
      };
    }
  }

  return {
    ok: true,
    message: "Pengaturan dihapus; halaman kembali ke tampilan bawaan.",
  };
}
