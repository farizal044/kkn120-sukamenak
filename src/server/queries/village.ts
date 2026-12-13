import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";

const VILLAGE_ID = "main";

const villageProfileSelect = {
  id: true,
  name: true,
  tagline: true,
  summary: true,
  history: true,
  vision: true,
  mission: true,
  address: true,
  phone: true,
  email: true,
  instagramUrl: true,
  facebookUrl: true,
  youtubeUrl: true,
  areaHectare: true,
  population: true,
  households: true,
  hamlets: true,
  rwCount: true,
  rtCount: true,
  boundaryNorth: true,
  boundaryEast: true,
  boundarySouth: true,
  boundaryWest: true,
  latitude: true,
  longitude: true,
  defaultZoom: true,
  coverUrl: true,
  coverCloudinaryId: true,
  sourceNotes: true,
  createdAt: true,
  updatedAt: true,
} as const;

const mapPointSelect = {
  id: true,
  name: true,
  category: true,
  description: true,
  address: true,
  latitude: true,
  longitude: true,
  imageUrl: true,
  order: true,
} as const;

export const getVillageProfile = cache(() =>
  prisma.villageProfile.findUnique({
    where: { id: VILLAGE_ID },
    select: villageProfileSelect,
  }),
);

export function getVillageSections() {
  return prisma.villageSection.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true, content: true },
  });
}

export function getVillageStatistics() {
  return prisma.villageStatistic.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      label: true,
      value: true,
      unit: true,
      category: true,
    },
  });
}

export function getVillagePotentials() {
  return prisma.villagePotential.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      category: true,
      description: true,
      commodities: true,
      landAreaHectare: true,
      farmerCount: true,
      annualProduction: true,
      productionUnit: true,
      imageUrl: true,
    },
  });
}

export function getLatestVillagePotentials(limit = 3) {
  return prisma.villagePotential.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    take: limit,
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      category: true,
      description: true,
      commodities: true,
      imageUrl: true,
    },
  });
}

export function getVillageFarmerGroups() {
  return prisma.villageFarmerGroup.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      leader: true,
      memberCount: true,
      commodities: true,
      landAreaHectare: true,
      address: true,
      phone: true,
      latitude: true,
      longitude: true,
      imageUrl: true,
    },
  });
}

export function getVillageMapPoints() {
  return prisma.villageMapPoint.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: mapPointSelect,
  });
}

export function getVillageSources() {
  return prisma.villageSource.findMany({
    where: { profileId: VILLAGE_ID, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true, url: true, publishedAt: true },
  });
}

export function getVillageAgricultureSummary() {
  return prisma.villagePotential.aggregate({
    where: {
      profileId: VILLAGE_ID,
      published: true,
      category: "PERTANIAN",
    },
    _count: { _all: true },
    _sum: { landAreaHectare: true, farmerCount: true },
  });
}

export function getVillageContentCounts() {
  return Promise.all([
    prisma.villagePotential.count({ where: { profileId: VILLAGE_ID } }),
    prisma.villageMapPoint.count({ where: { profileId: VILLAGE_ID } }),
    prisma.villageFarmerGroup.count({ where: { profileId: VILLAGE_ID } }),
  ]).then(([potentials, mapPoints, farmerGroups]) => ({
    potentials,
    mapPoints,
    farmerGroups,
  }));
}

// --- ADMIN ---

export function getAdminVillageSections() {
  return prisma.villageSection.findMany({
    where: { profileId: VILLAGE_ID },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      order: true,
      published: true,
      updatedAt: true,
    },
  });
}

export function getVillageSectionById(id: string) {
  return prisma.villageSection.findUnique({ where: { id } });
}

export function getAdminVillageStatistics() {
  return prisma.villageStatistic.findMany({
    where: { profileId: VILLAGE_ID },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      label: true,
      value: true,
      unit: true,
      category: true,
      order: true,
      published: true,
    },
  });
}

export function getVillageStatisticById(id: string) {
  return prisma.villageStatistic.findUnique({ where: { id } });
}

export function getAdminVillagePotentials() {
  return prisma.villagePotential.findMany({
    where: { profileId: VILLAGE_ID },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      category: true,
      commodities: true,
      landAreaHectare: true,
      farmerCount: true,
      order: true,
      published: true,
    },
  });
}

export function getVillagePotentialById(id: string) {
  return prisma.villagePotential.findUnique({ where: { id } });
}

export function getAdminVillageFarmerGroups() {
  return prisma.villageFarmerGroup.findMany({
    where: { profileId: VILLAGE_ID },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      leader: true,
      memberCount: true,
      commodities: true,
      landAreaHectare: true,
      imageUrl: true,
      published: true,
      order: true,
    },
  });
}

export function getVillageFarmerGroupById(id: string) {
  return prisma.villageFarmerGroup.findUnique({ where: { id } });
}

export function getAdminVillageMapPoints() {
  return prisma.villageMapPoint.findMany({
    where: { profileId: VILLAGE_ID },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      category: true,
      address: true,
      latitude: true,
      longitude: true,
      published: true,
      order: true,
    },
  });
}

export function getVillageMapPointById(id: string) {
  return prisma.villageMapPoint.findUnique({ where: { id } });
}

export function getAdminVillageSources() {
  return prisma.villageSource.findMany({
    where: { profileId: VILLAGE_ID },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      url: true,
      publishedAt: true,
      order: true,
      published: true,
    },
  });
}

export function getVillageSourceById(id: string) {
  return prisma.villageSource.findUnique({ where: { id } });
}
