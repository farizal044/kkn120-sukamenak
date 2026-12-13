"use server";

import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/types";
import {
  outcomeSchema,
  type OutcomeFormValues,
} from "@/lib/validations/outcome";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

async function getRelatedSlugs(programIds: string[], activityIds: string[]) {
  const [programs, activities] = await Promise.all([
    prisma.program.findMany({
      where: { id: { in: programIds } },
      select: { slug: true },
    }),
    prisma.activity.findMany({
      where: { id: { in: activityIds } },
      select: { slug: true },
    }),
  ]);

  if (
    programs.length !== programIds.length ||
    activities.length !== activityIds.length
  ) {
    return null;
  }

  return {
    programSlugs: programs.map((program) => program.slug),
    activitySlugs: activities.map((activity) => activity.slug),
  };
}

function relatedIds(data: OutcomeFormValues) {
  return {
    programs: { set: data.programIds.map((id) => ({ id })) },
    activities: { set: data.activityIds.map((id) => ({ id })) },
  };
}

function evidenceEntries(data: OutcomeFormValues) {
  return data.evidence.map((item) => ({
    label: item.label,
    type: item.type,
    url: item.url,
  }));
}

function revalidateOutcome(
  current?: { programSlugs: string[]; activitySlugs: string[] },
  previous?: { programSlugs: string[]; activitySlugs: string[] },
) {
  revalidateContent("outcome", {
    programSlugs: [
      ...new Set([
        ...(current?.programSlugs ?? []),
        ...(previous?.programSlugs ?? []),
      ]),
    ],
    activitySlugs: [
      ...new Set([
        ...(current?.activitySlugs ?? []),
        ...(previous?.activitySlugs ?? []),
      ]),
    ],
  });
}

export async function createOutcome(
  input: OutcomeFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = outcomeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const data = parsed.data;
  const related = await getRelatedSlugs(data.programIds, data.activityIds);
  if (!related) {
    return { ok: false, message: "Program atau kegiatan terkait tidak ditemukan." };
  }

  await prisma.outcome.create({
    data: {
      title: data.title,
      description: data.description,
      verified: data.verified,
      programs: {
        connect: data.programIds.map((id) => ({ id })),
      },
      activities: {
        connect: data.activityIds.map((id) => ({ id })),
      },
      evidence: { create: evidenceEntries(data) },
    },
  });

  revalidateOutcome(related);
  return { ok: true, message: "Hasil & dampak berhasil dibuat." };
}

export async function updateOutcome(
  id: string,
  input: OutcomeFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = outcomeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.outcome.findUnique({
    where: { id },
    select: {
      programs: { select: { slug: true } },
      activities: { select: { slug: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Hasil & dampak tidak ditemukan." };
  }

  const data = parsed.data;
  const related = await getRelatedSlugs(data.programIds, data.activityIds);
  if (!related) {
    return { ok: false, message: "Program atau kegiatan terkait tidak ditemukan." };
  }

  await prisma.outcome.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      verified: data.verified,
      ...relatedIds(data),
      evidence: {
        deleteMany: {},
        create: evidenceEntries(data),
      },
    },
  });

  revalidateOutcome(related, {
    programSlugs: existing.programs.map((program) => program.slug),
    activitySlugs: existing.activities.map((activity) => activity.slug),
  });
  return { ok: true, message: "Hasil & dampak berhasil diperbarui." };
}

export async function deleteOutcome(id: string): Promise<ActionResult> {
  await requireAdmin();

  const existing = await prisma.outcome.findUnique({
    where: { id },
    select: {
      programs: { select: { slug: true } },
      activities: { select: { slug: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Hasil & dampak tidak ditemukan." };
  }

  await prisma.outcome.delete({ where: { id } });
  revalidateOutcome(undefined, {
    programSlugs: existing.programs.map((program) => program.slug),
    activitySlugs: existing.activities.map((activity) => activity.slug),
  });
  return { ok: true, message: "Hasil & dampak berhasil dihapus." };
}
