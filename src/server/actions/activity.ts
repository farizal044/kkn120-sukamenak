"use server";

import { prisma } from "@/lib/prisma";
import { slugify, uniqueSlug } from "@/lib/slug";
import type { ActionResult } from "@/lib/types";
import {
  activitySchema,
  type ActivityFormValues,
} from "@/lib/validations/activity";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

async function activitySlugExists(slug: string, excludeId?: string) {
  const found = await prisma.activity.findFirst({
    where: excludeId ? { slug, NOT: { id: excludeId } } : { slug },
    select: { id: true },
  });
  return Boolean(found);
}

async function programSlugsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await prisma.program.findMany({
    where: { id: { in: ids } },
    select: { slug: true },
  });
  return rows.map((row) => row.slug);
}

export async function createActivity(
  input: ActivityFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = activitySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;
  const slug = await uniqueSlug(slugify(data.title), (candidate) =>
    activitySlugExists(candidate),
  );

  await prisma.activity.create({
    data: {
      slug,
      title: data.title,
      date: new Date(data.date),
      category: data.category,
      description: data.description,
      location: data.location || null,
      programs: {
        connect: data.programIds.map((id) => ({ id })),
      },
    },
  });

  revalidateContent("activity", {
    slug,
    programSlugs: await programSlugsByIds(data.programIds),
  });
  return { ok: true, message: "Kegiatan berhasil dibuat." };
}

export async function updateActivity(
  id: string,
  input: ActivityFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = activitySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.activity.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      title: true,
      programs: { select: { slug: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Kegiatan tidak ditemukan." };
  }

  const data = parsed.data;
  const slug =
    existing.title === data.title
      ? existing.slug
      : await uniqueSlug(slugify(data.title), (candidate) =>
          activitySlugExists(candidate, id),
        );

  await prisma.activity.update({
    where: { id },
    data: {
      slug,
      title: data.title,
      date: new Date(data.date),
      category: data.category,
      description: data.description,
      location: data.location || null,
      programs: {
        set: data.programIds.map((programId) => ({ id: programId })),
      },
    },
  });

  const slugs = new Set([
    ...existing.programs.map((program) => program.slug),
    ...(await programSlugsByIds(data.programIds)),
  ]);

  revalidateContent("activity", {
    slug,
    previousSlug: existing.slug === slug ? undefined : existing.slug,
    programSlugs: [...slugs],
  });
  return { ok: true, message: "Kegiatan berhasil diperbarui." };
}

export async function deleteActivity(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.activity.findUnique({
    where: { id },
    select: {
      slug: true,
      programs: { select: { slug: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Kegiatan tidak ditemukan." };
  }

  await prisma.activity.delete({ where: { id } });

  revalidateContent("activity", {
    slug: existing.slug,
    programSlugs: existing.programs.map((program) => program.slug),
  });
  return { ok: true, message: "Kegiatan berhasil dihapus." };
}
