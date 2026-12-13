"use server";

import { prisma } from "@/lib/prisma";
import { deleteVillageAsset } from "@/lib/cloudinary";
import type { ActionResult } from "@/lib/types";
import {
  villageFarmerGroupSchema,
  villageMapPointSchema,
  villagePotentialSchema,
  villageProfileSchema,
  villageSectionSchema,
  villageSourceSchema,
  villageStatisticSchema,
  type VillageFarmerGroupFormValues,
  type VillageMapPointFormValues,
  type VillagePotentialFormValues,
  type VillageProfileFormValues,
  type VillageSectionFormValues,
  type VillageSourceFormValues,
  type VillageStatisticFormValues,
} from "@/lib/validations/village";
import { requireAdmin } from "@/server/auth-guard";
import { revalidateContent } from "@/server/revalidate";

const VILLAGE_ID = "main";

function toNumber(value: string): number | null {
  return value ? Number(value) : null;
}

function toInt(value: string): number | null {
  return value ? Number.parseInt(value, 10) : null;
}

function toList(values: string[]): string[] {
  return Array.from(
    new Set(values.map((value) => value.trim()).filter(Boolean)),
  );
}

async function villageProfileExists(): Promise<boolean> {
  const profile = await prisma.villageProfile.findUnique({
    where: { id: VILLAGE_ID },
    select: { id: true },
  });
  return Boolean(profile);
}

async function cleanupVillageAsset(
  publicId: string | null | undefined,
): Promise<string | undefined> {
  if (!publicId) return undefined;
  try {
    await deleteVillageAsset(publicId);
    return undefined;
  } catch (error) {
    console.error("Could not remove a village asset from Cloudinary.", {
      publicId,
      error,
    });
    return "Data tersimpan, tetapi aset gambar lama belum terhapus dari Cloudinary.";
  }
}

function profileData(data: VillageProfileFormValues) {
  return {
    name: data.name,
    tagline: data.tagline || null,
    summary: data.summary,
    history: data.history || null,
    vision: data.vision || null,
    mission: toList(data.mission),
    address: data.address || null,
    phone: data.phone || null,
    email: data.email || null,
    instagramUrl: data.instagramUrl || null,
    facebookUrl: data.facebookUrl || null,
    youtubeUrl: data.youtubeUrl || null,
    areaHectare: toNumber(data.areaHectare),
    population: toInt(data.population),
    households: toInt(data.households),
    hamlets: toList(data.hamlets),
    rwCount: toInt(data.rwCount),
    rtCount: toInt(data.rtCount),
    boundaryNorth: data.boundaryNorth || null,
    boundaryEast: data.boundaryEast || null,
    boundarySouth: data.boundarySouth || null,
    boundaryWest: data.boundaryWest || null,
    latitude: toNumber(data.latitude),
    longitude: toNumber(data.longitude),
    defaultZoom: Number.parseInt(data.defaultZoom, 10),
    coverUrl: data.coverUrl || null,
    coverCloudinaryId: data.coverCloudinaryId || null,
    sourceNotes: data.sourceNotes || null,
  };
}

export async function upsertVillageProfile(
  input: VillageProfileFormValues,
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = villageProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }

  const existing = await prisma.villageProfile.findUnique({
    where: { id: VILLAGE_ID },
    select: { coverCloudinaryId: true },
  });
  const data = profileData(parsed.data);

  await prisma.villageProfile.upsert({
    where: { id: VILLAGE_ID },
    create: { id: VILLAGE_ID, ...data },
    update: data,
  });

  let warning: string | undefined;
  if (
    existing?.coverCloudinaryId &&
    existing.coverCloudinaryId !== data.coverCloudinaryId
  ) {
    warning = await cleanupVillageAsset(existing.coverCloudinaryId);
  }

  revalidateContent("village");
  return {
    ok: true,
    message: existing
      ? "Profil desa berhasil diperbarui."
      : "Profil desa berhasil dibuat.",
    warning,
  };
}

export async function deleteVillageProfile(id: string): Promise<ActionResult> {
  await requireAdmin();
  const profileId = id || VILLAGE_ID;

  const existing = await prisma.villageProfile.findUnique({
    where: { id: profileId },
    select: {
      coverCloudinaryId: true,
      potentials: { select: { imageCloudinaryId: true } },
      mapPoints: { select: { imageCloudinaryId: true } },
    },
  });
  if (!existing) {
    return { ok: false, message: "Profil desa belum tersedia." };
  }

  await prisma.villageProfile.delete({ where: { id: profileId } });

  const assetIds = [
    existing.coverCloudinaryId,
    ...existing.potentials.map((potential) => potential.imageCloudinaryId),
    ...existing.mapPoints.map((point) => point.imageCloudinaryId),
  ].filter((value): value is string => Boolean(value));

  let warning: string | undefined;
  for (const assetId of assetIds) {
    const cleanupWarning = await cleanupVillageAsset(assetId);
    if (cleanupWarning) warning = cleanupWarning;
  }

  revalidateContent("village");

  return {
    ok: true,
    message: "Profil desa beserta seluruh konten turunannya berhasil dihapus.",
    warning,
  };
}

// --- NARASI / SECTION ---

export async function createVillageSection(
  input: VillageSectionFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageSectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  if (!(await villageProfileExists())) {
    return { ok: false, message: "Lengkapi profil desa terlebih dahulu." };
  }

  await prisma.villageSection.create({
    data: {
      profileId: VILLAGE_ID,
      title: parsed.data.title,
      content: parsed.data.content,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Narasi profil berhasil dibuat." };
}

export async function updateVillageSection(
  id: string,
  input: VillageSectionFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageSectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  const existing = await prisma.villageSection.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Narasi profil tidak ditemukan." };
  }

  await prisma.villageSection.update({
    where: { id },
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Narasi profil berhasil diperbarui." };
}

export async function deleteVillageSection(id: string): Promise<ActionResult> {
  await requireAdmin();
  const existing = await prisma.villageSection.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Narasi profil tidak ditemukan." };
  }
  await prisma.villageSection.delete({ where: { id } });
  revalidateContent("village");
  return { ok: true, message: "Narasi profil berhasil dihapus." };
}

// --- STATISTIK ---

export async function createVillageStatistic(
  input: VillageStatisticFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageStatisticSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  if (!(await villageProfileExists())) {
    return { ok: false, message: "Lengkapi profil desa terlebih dahulu." };
  }

  await prisma.villageStatistic.create({
    data: {
      profileId: VILLAGE_ID,
      label: parsed.data.label,
      value: parsed.data.value,
      unit: parsed.data.unit || null,
      category: parsed.data.category,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Statistik desa berhasil dibuat." };
}

export async function updateVillageStatistic(
  id: string,
  input: VillageStatisticFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageStatisticSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  const existing = await prisma.villageStatistic.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Statistik desa tidak ditemukan." };
  }

  await prisma.villageStatistic.update({
    where: { id },
    data: {
      label: parsed.data.label,
      value: parsed.data.value,
      unit: parsed.data.unit || null,
      category: parsed.data.category,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Statistik desa berhasil diperbarui." };
}

export async function deleteVillageStatistic(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  const existing = await prisma.villageStatistic.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Statistik desa tidak ditemukan." };
  }
  await prisma.villageStatistic.delete({ where: { id } });
  revalidateContent("village");
  return { ok: true, message: "Statistik desa berhasil dihapus." };
}

// --- POTENSI ---

export async function createVillagePotential(
  input: VillagePotentialFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villagePotentialSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  if (!(await villageProfileExists())) {
    return { ok: false, message: "Lengkapi profil desa terlebih dahulu." };
  }

  await prisma.villagePotential.create({
    data: {
      profileId: VILLAGE_ID,
      title: parsed.data.title,
      category: parsed.data.category,
      description: parsed.data.description,
      commodities: toList(parsed.data.commodities),
      landAreaHectare: toNumber(parsed.data.landAreaHectare),
      farmerCount: toInt(parsed.data.farmerCount),
      annualProduction: toNumber(parsed.data.annualProduction),
      productionUnit: parsed.data.productionUnit || null,
      imageUrl: parsed.data.imageUrl || null,
      imageCloudinaryId: parsed.data.imageCloudinaryId || null,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Potensi desa berhasil dibuat." };
}

export async function updateVillagePotential(
  id: string,
  input: VillagePotentialFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villagePotentialSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  const existing = await prisma.villagePotential.findUnique({
    where: { id },
    select: { imageCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Potensi desa tidak ditemukan." };
  }

  const data = {
    title: parsed.data.title,
    category: parsed.data.category,
    description: parsed.data.description,
    commodities: toList(parsed.data.commodities),
    landAreaHectare: toNumber(parsed.data.landAreaHectare),
    farmerCount: toInt(parsed.data.farmerCount),
    annualProduction: toNumber(parsed.data.annualProduction),
    productionUnit: parsed.data.productionUnit || null,
    imageUrl: parsed.data.imageUrl || null,
    imageCloudinaryId: parsed.data.imageCloudinaryId || null,
    order: Number.parseInt(parsed.data.order, 10),
    published: parsed.data.published,
  };

  await prisma.villagePotential.update({ where: { id }, data });

  let warning: string | undefined;
  if (
    existing.imageCloudinaryId &&
    existing.imageCloudinaryId !== data.imageCloudinaryId
  ) {
    warning = await cleanupVillageAsset(existing.imageCloudinaryId);
  }

  revalidateContent("village");
  return {
    ok: true,
    message: "Potensi desa berhasil diperbarui.",
    warning,
  };
}

export async function deleteVillagePotential(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  const existing = await prisma.villagePotential.findUnique({
    where: { id },
    select: { imageCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Potensi desa tidak ditemukan." };
  }
  await prisma.villagePotential.delete({ where: { id } });
  const warning = await cleanupVillageAsset(existing.imageCloudinaryId);
  revalidateContent("village");
  return {
    ok: true,
    message: "Potensi desa berhasil dihapus.",
    warning,
  };
}

// --- KELOMPOK TANI ---

export async function createVillageFarmerGroup(
  input: VillageFarmerGroupFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageFarmerGroupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  if (!(await villageProfileExists())) {
    return { ok: false, message: "Lengkapi profil desa terlebih dahulu." };
  }

  await prisma.villageFarmerGroup.create({
    data: {
      profileId: VILLAGE_ID,
      name: parsed.data.name,
      leader: parsed.data.leader || null,
      memberCount: toInt(parsed.data.memberCount),
      commodities: toList(parsed.data.commodities),
      landAreaHectare: toNumber(parsed.data.landAreaHectare),
      address: parsed.data.address || null,
      phone: parsed.data.phone || null,
      latitude: toNumber(parsed.data.latitude),
      longitude: toNumber(parsed.data.longitude),
      imageUrl: parsed.data.imageUrl || null,
      imageCloudinaryId: parsed.data.imageCloudinaryId || null,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Kelompok tani berhasil dibuat." };
}

export async function updateVillageFarmerGroup(
  id: string,
  input: VillageFarmerGroupFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageFarmerGroupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  const existing = await prisma.villageFarmerGroup.findUnique({
    where: { id },
    select: { imageCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Kelompok tani tidak ditemukan." };
  }

  const data = {
    name: parsed.data.name,
    leader: parsed.data.leader || null,
    memberCount: toInt(parsed.data.memberCount),
    commodities: toList(parsed.data.commodities),
    landAreaHectare: toNumber(parsed.data.landAreaHectare),
    address: parsed.data.address || null,
    phone: parsed.data.phone || null,
    latitude: toNumber(parsed.data.latitude),
    longitude: toNumber(parsed.data.longitude),
    imageUrl: parsed.data.imageUrl || null,
    imageCloudinaryId: parsed.data.imageCloudinaryId || null,
    order: Number.parseInt(parsed.data.order, 10),
    published: parsed.data.published,
  };

  await prisma.villageFarmerGroup.update({ where: { id }, data });

  let warning: string | undefined;
  if (
    existing.imageCloudinaryId &&
    existing.imageCloudinaryId !== data.imageCloudinaryId
  ) {
    warning = await cleanupVillageAsset(existing.imageCloudinaryId);
  }

  revalidateContent("village");
  return {
    ok: true,
    message: "Kelompok tani berhasil diperbarui.",
    warning,
  };
}

export async function deleteVillageFarmerGroup(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  const existing = await prisma.villageFarmerGroup.findUnique({
    where: { id },
    select: { imageCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Kelompok tani tidak ditemukan." };
  }
  await prisma.villageFarmerGroup.delete({ where: { id } });
  const warning = await cleanupVillageAsset(existing.imageCloudinaryId);
  revalidateContent("village");
  return {
    ok: true,
    message: "Kelompok tani berhasil dihapus.",
    warning,
  };
}

// --- TITIK PETA ---

export async function createVillageMapPoint(
  input: VillageMapPointFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageMapPointSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  if (!(await villageProfileExists())) {
    return { ok: false, message: "Lengkapi profil desa terlebih dahulu." };
  }

  await prisma.villageMapPoint.create({
    data: {
      profileId: VILLAGE_ID,
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description || null,
      address: parsed.data.address || null,
      latitude: Number(parsed.data.latitude),
      longitude: Number(parsed.data.longitude),
      imageUrl: parsed.data.imageUrl || null,
      imageCloudinaryId: parsed.data.imageCloudinaryId || null,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Titik peta berhasil dibuat." };
}

export async function updateVillageMapPoint(
  id: string,
  input: VillageMapPointFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageMapPointSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  const existing = await prisma.villageMapPoint.findUnique({
    where: { id },
    select: { imageCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Titik peta tidak ditemukan." };
  }

  const data = {
    name: parsed.data.name,
    category: parsed.data.category,
    description: parsed.data.description || null,
    address: parsed.data.address || null,
    latitude: Number(parsed.data.latitude),
    longitude: Number(parsed.data.longitude),
    imageUrl: parsed.data.imageUrl || null,
    imageCloudinaryId: parsed.data.imageCloudinaryId || null,
    order: Number.parseInt(parsed.data.order, 10),
    published: parsed.data.published,
  };

  await prisma.villageMapPoint.update({ where: { id }, data });

  let warning: string | undefined;
  if (
    existing.imageCloudinaryId &&
    existing.imageCloudinaryId !== data.imageCloudinaryId
  ) {
    warning = await cleanupVillageAsset(existing.imageCloudinaryId);
  }

  revalidateContent("village");
  return {
    ok: true,
    message: "Titik peta berhasil diperbarui.",
    warning,
  };
}

export async function deleteVillageMapPoint(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  const existing = await prisma.villageMapPoint.findUnique({
    where: { id },
    select: { imageCloudinaryId: true },
  });
  if (!existing) {
    return { ok: false, message: "Titik peta tidak ditemukan." };
  }
  await prisma.villageMapPoint.delete({ where: { id } });
  const warning = await cleanupVillageAsset(existing.imageCloudinaryId);
  revalidateContent("village");
  return { ok: true, message: "Titik peta berhasil dihapus.", warning };
}

// --- SUMBER DATA ---

export async function createVillageSource(
  input: VillageSourceFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageSourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  if (!(await villageProfileExists())) {
    return { ok: false, message: "Lengkapi profil desa terlebih dahulu." };
  }

  await prisma.villageSource.create({
    data: {
      profileId: VILLAGE_ID,
      title: parsed.data.title,
      url: parsed.data.url,
      publishedAt: parsed.data.publishedAt || null,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Sumber data berhasil dibuat." };
}

export async function updateVillageSource(
  id: string,
  input: VillageSourceFormValues,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = villageSourceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Data tidak valid.",
    };
  }
  const existing = await prisma.villageSource.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Sumber data tidak ditemukan." };
  }

  await prisma.villageSource.update({
    where: { id },
    data: {
      title: parsed.data.title,
      url: parsed.data.url,
      publishedAt: parsed.data.publishedAt || null,
      order: Number.parseInt(parsed.data.order, 10),
      published: parsed.data.published,
    },
  });
  revalidateContent("village");
  return { ok: true, message: "Sumber data berhasil diperbarui." };
}

export async function deleteVillageSource(id: string): Promise<ActionResult> {
  await requireAdmin();
  const existing = await prisma.villageSource.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, message: "Sumber data tidak ditemukan." };
  }
  await prisma.villageSource.delete({ where: { id } });
  revalidateContent("village");
  return { ok: true, message: "Sumber data berhasil dihapus." };
}
