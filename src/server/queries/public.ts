import "server-only";

import { prisma } from "@/lib/prisma";

/**
 * SATU-SATUNYA sumber data publik. Semua filter privasi diverifikasi di sini:
 * - media  → permissionStatus: APPROVED
 * - outcome → verified: true
 * - member  → published: true
 * Jangan query Prisma langsung dari komponen/halaman publik.
 */

const programCardSelect = {
  id: true,
  name: true,
  slug: true,
  sector: true,
  status: true,
  description: true,
  plannedDate: true,
  updatedAt: true,
} as const;

const activityListSelect = {
  id: true,
  title: true,
  slug: true,
  date: true,
  category: true,
  description: true,
  location: true,
  programs: {
    select: { name: true, slug: true },
  },
} as const;

const mediaSelect = {
  id: true,
  title: true,
  type: true,
  secureUrl: true,
  alt: true,
  caption: true,
  createdAt: true,
} as const;

export function getLatestPrograms(limit = 3) {
  return prisma.program.findMany({
    take: limit,
    orderBy: { updatedAt: "desc" },
    select: programCardSelect,
  });
}

export function getPrograms() {
  return prisma.program.findMany({
    orderBy: { updatedAt: "desc" },
    select: programCardSelect,
  });
}

export function getProgramSectorCounts() {
  return prisma.program.groupBy({
    by: ["sector"],
    _count: { _all: true },
  });
}

export function getProgramBySlug(slug: string) {
  return prisma.program.findUnique({
    where: { slug },
    select: {
      ...programCardSelect,
      objectives: true,
      targetAudience: true,
      activities: {
        orderBy: { date: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          date: true,
          category: true,
          description: true,
          location: true,
        },
      },
      outcomes: {
        where: { verified: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          evidence: {
            select: {
              id: true,
              label: true,
              type: true,
              url: true,
            },
          },
        },
      },
      media: {
        where: { permissionStatus: "APPROVED" },
        orderBy: { createdAt: "desc" },
        select: mediaSelect,
      },
    },
  });
}

export function getActivities(order: "asc" | "desc" = "desc") {
  return prisma.activity.findMany({
    orderBy: { date: order },
    select: activityListSelect,
  });
}

export function getVerifiedOutcomes() {
  return prisma.outcome.findMany({
    where: { verified: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      programs: { select: { name: true, slug: true } },
      evidence: {
        select: { id: true, label: true, type: true, url: true },
      },
    },
  });
}

export function getApprovedMedia() {
  return prisma.mediaItem.findMany({
    where: { permissionStatus: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: mediaSelect,
  });
}

export function getLatestApprovedMedia(limit = 6) {
  return prisma.mediaItem.findMany({
    where: { permissionStatus: "APPROVED" },
    take: limit,
    orderBy: { createdAt: "desc" },
    select: mediaSelect,
  });
}

export function getPublishedMembers() {
  return prisma.member.findMany({
    where: { published: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      role: true,
      photoUrl: true,
    },
  });
}
