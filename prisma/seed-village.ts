import { PrismaClient } from "@prisma/client";

import {
  VILLAGE_ID,
  villagePotentialSeeds,
  villageProfileSeed,
  villageSectionSeeds,
  villageSourceSeeds,
  villageStatisticSeeds,
} from "./village-seed-data";

const prisma = new PrismaClient();

/**
 * Seed idempotent untuk modul Profil Desa.
 *
 * - Profil tidak ditimpa bila sudah ada agar perubahan admin tidak hilang.
 * - Konten anak memakai ID deterministik dan hanya dibuat bila belum ada.
 * - Tidak ada penghapusan data.
 */
async function main() {
  const existing = await prisma.villageProfile.findUnique({
    where: { id: VILLAGE_ID },
    select: { id: true },
  });

  if (existing) {
    console.log("Profil desa sudah ada — profil tidak diubah.");
  } else {
    await prisma.villageProfile.create({ data: villageProfileSeed });
    console.log("Profil desa dibuat dari data awal.");
  }

  let createdSections = 0;
  for (const section of villageSectionSeeds) {
    const found = await prisma.villageSection.findUnique({
      where: { id: section.id },
      select: { id: true },
    });
    if (found) continue;
    await prisma.villageSection.create({
      data: { ...section, profileId: VILLAGE_ID },
    });
    createdSections += 1;
  }

  let createdStatistics = 0;
  for (const statistic of villageStatisticSeeds) {
    const found = await prisma.villageStatistic.findUnique({
      where: { id: statistic.id },
      select: { id: true },
    });
    if (found) continue;
    await prisma.villageStatistic.create({
      data: { ...statistic, profileId: VILLAGE_ID },
    });
    createdStatistics += 1;
  }

  let createdPotentials = 0;
  for (const potential of villagePotentialSeeds) {
    const found = await prisma.villagePotential.findUnique({
      where: { id: potential.id },
      select: { id: true },
    });
    if (found) continue;
    await prisma.villagePotential.create({
      data: { ...potential, profileId: VILLAGE_ID },
    });
    createdPotentials += 1;
  }

  let createdSources = 0;
  for (const source of villageSourceSeeds) {
    const found = await prisma.villageSource.findUnique({
      where: { id: source.id },
      select: { id: true },
    });
    if (found) continue;
    await prisma.villageSource.create({
      data: { ...source, profileId: VILLAGE_ID },
    });
    createdSources += 1;
  }

  console.log(
    `Seed profil desa selesai: ${createdSections} narasi, ${createdStatistics} statistik, ${createdPotentials} potensi, ${createdSources} sumber baru.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
