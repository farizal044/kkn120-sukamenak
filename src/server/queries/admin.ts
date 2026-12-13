import "server-only";

import { prisma } from "@/lib/prisma";

export function getAdminPrograms() {
  return prisma.program.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      sector: true,
      status: true,
      plannedDate: true,
      updatedAt: true,
    },
  });
}

export function getAdminTimelinePrograms() {
  return prisma.program.findMany({
    orderBy: [{ plannedDate: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      sector: true,
      status: true,
      plannedDate: true,
      updatedAt: true,
    },
  });
}

export function getProgramById(id: string) {
  return prisma.program.findUnique({ where: { id } });
}

export function getProgramOptions() {
  return prisma.program.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export function getAdminActivities() {
  return prisma.activity.findMany({
    orderBy: { date: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      date: true,
      category: true,
      location: true,
    },
  });
}

export function getActivityById(id: string) {
  return prisma.activity.findUnique({
    where: { id },
    include: { programs: { select: { id: true } } },
  });
}

export function getActivityOptions() {
  return prisma.activity.findMany({
    orderBy: { date: "desc" },
    select: { id: true, title: true, date: true },
  });
}

export function getAdminOutcomes() {
  return prisma.outcome.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      verified: true,
      updatedAt: true,
      programs: { select: { name: true } },
      activities: { select: { title: true } },
    },
  });
}

export function getOutcomeById(id: string) {
  return prisma.outcome.findUnique({
    where: { id },
    include: {
      programs: { select: { id: true } },
      activities: { select: { id: true } },
      evidence: { select: { label: true, type: true, url: true } },
    },
  });
}

export function getAdminMedia() {
  return prisma.mediaItem.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      type: true,
      secureUrl: true,
      alt: true,
      permissionStatus: true,
      createdAt: true,
    },
  });
}

export function getMediaById(id: string) {
  return prisma.mediaItem.findUnique({
    where: { id },
    include: {
      programs: { select: { id: true } },
      activities: { select: { id: true } },
    },
  });
}

export function getAdminMembers() {
  return prisma.member.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      role: true,
      photoUrl: true,
      published: true,
    },
  });
}

export function getMemberById(id: string) {
  return prisma.member.findUnique({ where: { id } });
}

export function getAdminUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
}

export function getAdminPageAppearances() {
  return prisma.pageAppearance.findMany({
    orderBy: { pageKey: "asc" },
  });
}

export function getAdminPageAppearance(pageKey: string) {
  return prisma.pageAppearance.findUnique({ where: { pageKey } });
}

export function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}
