"use server";

import { prisma } from "@/lib/prisma";
import { deleteContentCoverAsset } from "@/lib/cloudinary";
import { slugify, uniqueSlug } from "@/lib/slug";
import type { ActionResult } from "@/lib/types";
import {
  programSchema,
  type ProgramFormValues,
} from "@/lib/validations/program";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

async function programSlugExists(slug: string, excludeId?: string) {
  const found = await prisma.program.findFirst({
    where: excludeId ? { slug, NOT: { id: excludeId } } : { slug },
    select: { id: true },
  });
  return Boolean(found);
}

function toDate(value: string | undefined): Date | null {
  return value ? new Date(value) : null;
}

export async function createProgram(
  input: ProgramFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = programSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;
  const slug = await uniqueSlug(slugify(data.name), (candidate) =>
    programSlugExists(candidate),
  );

  await prisma.program.create({
    data: {
      slug,
      name: data.name,
      sector: data.sector,
      description: data.description,
      objectives: data.objectives,
      targetAudience: data.targetAudience,
      status: data.status,
      plannedDate: toDate(data.plannedDate),
      coverUrl: data.coverUrl || null,
      coverCloudinaryId: data.coverCloudinaryId || null,
    },
  });

  revalidateContent("program", { slug });
  return { ok: true, message: "Program kerja berhasil dibuat." };
}

export async function updateProgram(
  id: string,
  input: ProgramFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = programSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.program.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      name: true,
      coverCloudinaryId: true,
    },
  });
  if (!existing) {
    return { ok: false, message: "Program kerja tidak ditemukan." };
  }

  const data = parsed.data;
  const slug =
    existing.name === data.name
      ? existing.slug
      : await uniqueSlug(slugify(data.name), (candidate) =>
          programSlugExists(candidate, id),
        );

  await prisma.program.update({
    where: { id },
    data: {
      slug,
      name: data.name,
      sector: data.sector,
      description: data.description,
      objectives: data.objectives,
      targetAudience: data.targetAudience,
      status: data.status,
      plannedDate: toDate(data.plannedDate),
      coverUrl: data.coverUrl || null,
      coverCloudinaryId: data.coverCloudinaryId || null,
    },
  });

  let warning: string | undefined;
  const nextCoverId = data.coverCloudinaryId || null;
  if (existing.coverCloudinaryId && existing.coverCloudinaryId !== nextCoverId) {
    try {
      await deleteContentCoverAsset(existing.coverCloudinaryId);
    } catch {
      console.error("Could not remove the previous program cover from Cloudinary.", {
        programId: id,
        cloudinaryId: existing.coverCloudinaryId,
      });
      warning =
        "Perubahan tersimpan, tetapi foto sampul lama belum terhapus dari Cloudinary.";
    }
  }

  revalidateContent("program", {
    slug,
    previousSlug: existing.slug !== slug ? existing.slug : undefined,
  });
  return {
    ok: true,
    message: "Program kerja berhasil diperbarui.",
    warning,
  };
}

export async function deleteProgram(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.program.findUnique({
    where: { id },
    select: { slug: true, coverCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Program kerja tidak ditemukan." };
  }

  await prisma.program.delete({ where: { id } });

  let warning: string | undefined;
  if (existing.coverCloudinaryId) {
    try {
      await deleteContentCoverAsset(existing.coverCloudinaryId);
    } catch {
      console.error("Could not remove the program cover from Cloudinary.", {
        programId: id,
        cloudinaryId: existing.coverCloudinaryId,
      });
      warning =
        "Program terhapus, tetapi foto sampulnya belum terhapus dari Cloudinary.";
    }
  }

  revalidateContent("program", { slug: existing.slug });
  return {
    ok: true,
    message: "Program kerja berhasil dihapus.",
    warning,
  };
}
