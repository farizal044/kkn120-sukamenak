import "server-only";

import { cache } from "react";

import type { PublicPageKey } from "@/content/page-appearance";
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
  coverUrl: true,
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
  coverUrl: true,
  socialMediaUrl: true,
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

export function getTimelinePrograms() {
  return prisma.program.findMany({
    where: { plannedDate: { not: null } },
    orderBy: [{ plannedDate: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      sector: true,
      status: true,
      plannedDate: true,
      description: true,
    },
  });
}

export function getProgramSectorCounts() {
  return prisma.program.groupBy({
    by: ["sector"],
    _count: { _all: true },
  });
}

export const getProgramBySlug = cache((slug: string) => {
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
          coverUrl: true,
          socialMediaUrl: true,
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
});

export function getActivities(order: "asc" | "desc" = "desc") {
  return prisma.activity.findMany({
    orderBy: { date: order },
    select: activityListSelect,
  });
}

export const getActivityBySlug = cache((slug: string) => {
  return prisma.activity.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      date: true,
      category: true,
      description: true,
      location: true,
      coverUrl: true,
      socialMediaUrl: true,
      programs: {
        select: { id: true, name: true, slug: true, sector: true },
      },
      outcomes: {
        where: { verified: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          evidence: {
            select: { id: true, label: true, type: true, url: true },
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
});

export function getVerifiedOutcomes() {
  return prisma.outcome.findMany({
    where: { verified: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      programs: { select: { name: true, slug: true } },
      activities: { select: { title: true, slug: true } },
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

export function getPublicPageAppearance(pageKey: PublicPageKey) {
  return prisma.pageAppearance.findUnique({
    where: { pageKey },
    select: {
      title: true,
      subtitle: true,
      backgroundUrl: true,
    },
  });
}

export function getPublishedMembers() {
  return prisma.member
    .findMany({
      where: {
        published: true,
        photoUrl: { not: null },
        role: { notIn: ["Bendahara", "Sekretaris"] },
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        role: true,
        photoUrl: true,
      },
    })
    .then((members) =>
      members.flatMap((member) =>
        member.photoUrl
          ? [{ id: member.id, role: member.role, photoUrl: member.photoUrl }]
          : [],
      ),
    );
}
