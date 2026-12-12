"use server";

import { prisma } from "@/lib/prisma";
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
    select: { id: true, slug: true, name: true },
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
    },
  });

  revalidateContent("program", {
    slug,
    previousSlug: existing.slug !== slug ? existing.slug : undefined,
  });
  return { ok: true, message: "Program kerja berhasil diperbarui." };
}

export async function deleteProgram(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.program.findUnique({
    where: { id },
    select: { slug: true },
  });
  if (!existing) {
    return { ok: false, message: "Program kerja tidak ditemukan." };
  }

  await prisma.program.delete({ where: { id } });

  revalidateContent("program", { slug: existing.slug });
  return { ok: true, message: "Program kerja berhasil dihapus." };
}
