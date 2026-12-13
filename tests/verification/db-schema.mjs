import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const EXPECTED_TABLES = [
  "User",
  "Program",
  "Activity",
  "Outcome",
  "Evidence",
  "MediaItem",
  "Member",
  "PageAppearance",
  "VillageProfile",
  "VillageSection",
  "VillageStatistic",
  "VillagePotential",
  "VillageFarmerGroup",
  "VillageMapPoint",
  "VillageSource",
];

const EXPECTED_ENUMS = [
  "Role",
  "Sector",
  "ProgramStatus",
  "PermissionStatus",
  "VillageStatisticCategory",
  "VillagePotentialCategory",
  "VillageMapCategory",
];
const EXPECTED_COLUMNS = [
  ["Program", "coverUrl"],
  ["Program", "coverCloudinaryId"],
  ["Activity", "coverUrl"],
  ["Activity", "coverCloudinaryId"],
  ["Activity", "socialMediaUrl"],
  ["PageAppearance", "pageKey"],
  ["PageAppearance", "title"],
  ["PageAppearance", "subtitle"],
  ["PageAppearance", "backgroundUrl"],
  ["PageAppearance", "backgroundCloudinaryId"],
  ["VillageProfile", "summary"],
  ["VillageProfile", "latitude"],
  ["VillageProfile", "longitude"],
  ["VillageSection", "content"],
  ["VillageStatistic", "category"],
  ["VillagePotential", "category"],
  ["VillagePotential", "imageCloudinaryId"],
  ["VillageFarmerGroup", "commodities"],
  ["VillageFarmerGroup", "imageCloudinaryId"],
  ["VillageMapPoint", "latitude"],
  ["VillageMapPoint", "longitude"],
  ["VillageSource", "url"],
];

try {
  const tables = await prisma.$queryRaw`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;
  const tableNames = tables.map((row) => row.table_name);
  assert.deepEqual(EXPECTED_TABLES.filter((name) => tableNames.includes(name)), EXPECTED_TABLES);

  const enums = await prisma.$queryRaw`
    SELECT t.typname AS name
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typtype = 'e' AND n.nspname = 'public'
    ORDER BY t.typname
  `;
  const enumNames = enums.map((row) => row.name);
  assert.deepEqual(EXPECTED_ENUMS.filter((name) => enumNames.includes(name)), EXPECTED_ENUMS);

  const sectorValues = await prisma.$queryRaw`
    SELECT e.enumlabel AS value
    FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'Sector'
    ORDER BY e.enumsortorder
  `;
  assert.deepEqual(
    sectorValues.map((row) => row.value),
    [
      "PENDIDIKAN_KESENIAN_OLAHRAGA",
      "KESEHATAN",
      "EKONOMI_UMKM",
      "TAMBAHAN",
      "INSIDENTAL",
    ],
  );

  const columns = await prisma.$queryRaw`
    SELECT table_name, column_name FROM information_schema.columns
    WHERE table_schema = 'public'
  `;
  const columnNames = columns.map((row) => `${row.table_name}.${row.column_name}`);
  assert.deepEqual(
    EXPECTED_COLUMNS.filter(([table, column]) => columnNames.includes(`${table}.${column}`)),
    EXPECTED_COLUMNS,
  );

  const adminCount = await prisma.user.count({ where: { role: "SUPER_ADMIN" } });
  assert.ok(adminCount >= 1, "Seed SUPER_ADMIN belum dijalankan");

  console.log(
    `OK — ${EXPECTED_TABLES.length} tabel, ${EXPECTED_ENUMS.length} enum, kolom konten, dan SUPER_ADMIN terverifikasi di Supabase.`,
  );
} catch (error) {
  console.error("FAIL — verifikasi schema database:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
