-- CreateEnum
CREATE TYPE "VillageStatisticCategory" AS ENUM ('UMUM', 'KEPENDUDUKAN', 'WILAYAH', 'PERTANIAN', 'EKONOMI', 'SARANA');

-- CreateEnum
CREATE TYPE "VillagePotentialCategory" AS ENUM ('PERTANIAN', 'PERKEBUNAN', 'PETERNAKAN', 'PERIKANAN', 'UMKM', 'WISATA', 'SUMBER_DAYA_ALAM', 'LAINNYA');

-- CreateEnum
CREATE TYPE "VillageMapCategory" AS ENUM ('KANTOR_DESA', 'PENDIDIKAN', 'KESEHATAN', 'IBADAH', 'PERTANIAN', 'UMKM', 'WISATA', 'SARANA_UMUM', 'LAINNYA');

-- CreateTable
CREATE TABLE "VillageProfile" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "summary" TEXT NOT NULL,
    "history" TEXT,
    "vision" TEXT,
    "mission" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "instagramUrl" TEXT,
    "facebookUrl" TEXT,
    "youtubeUrl" TEXT,
    "areaHectare" DOUBLE PRECISION,
    "population" INTEGER,
    "households" INTEGER,
    "hamlets" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "rwCount" INTEGER,
    "rtCount" INTEGER,
    "boundaryNorth" TEXT,
    "boundaryEast" TEXT,
    "boundarySouth" TEXT,
    "boundaryWest" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "defaultZoom" INTEGER NOT NULL DEFAULT 13,
    "coverUrl" TEXT,
    "coverCloudinaryId" TEXT,
    "sourceNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillageProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillageSection" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL DEFAULT 'main',
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillageSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillageStatistic" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL DEFAULT 'main',
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "unit" TEXT,
    "category" "VillageStatisticCategory" NOT NULL DEFAULT 'UMUM',
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillageStatistic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillagePotential" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL DEFAULT 'main',
    "title" TEXT NOT NULL,
    "category" "VillagePotentialCategory" NOT NULL,
    "description" TEXT NOT NULL,
    "commodities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "landAreaHectare" DOUBLE PRECISION,
    "farmerCount" INTEGER,
    "annualProduction" DOUBLE PRECISION,
    "productionUnit" TEXT,
    "imageUrl" TEXT,
    "imageCloudinaryId" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillagePotential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillageFarmerGroup" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL DEFAULT 'main',
    "name" TEXT NOT NULL,
    "leader" TEXT,
    "memberCount" INTEGER,
    "commodities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "landAreaHectare" DOUBLE PRECISION,
    "address" TEXT,
    "phone" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillageFarmerGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillageMapPoint" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL DEFAULT 'main',
    "name" TEXT NOT NULL,
    "category" "VillageMapCategory" NOT NULL,
    "description" TEXT,
    "address" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "imageUrl" TEXT,
    "imageCloudinaryId" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillageMapPoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillageSource" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL DEFAULT 'main',
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publishedAt" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VillageSource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VillageSection_profileId_order_idx" ON "VillageSection"("profileId", "order");

-- CreateIndex
CREATE INDEX "VillageStatistic_profileId_order_idx" ON "VillageStatistic"("profileId", "order");

-- CreateIndex
CREATE INDEX "VillagePotential_profileId_category_order_idx" ON "VillagePotential"("profileId", "category", "order");

-- CreateIndex
CREATE INDEX "VillageFarmerGroup_profileId_order_idx" ON "VillageFarmerGroup"("profileId", "order");

-- CreateIndex
CREATE INDEX "VillageMapPoint_profileId_category_order_idx" ON "VillageMapPoint"("profileId", "category", "order");

-- CreateIndex
CREATE INDEX "VillageSource_profileId_order_idx" ON "VillageSource"("profileId", "order");

-- AddForeignKey
ALTER TABLE "VillageSection" ADD CONSTRAINT "VillageSection_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "VillageProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillageStatistic" ADD CONSTRAINT "VillageStatistic_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "VillageProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillagePotential" ADD CONSTRAINT "VillagePotential_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "VillageProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillageFarmerGroup" ADD CONSTRAINT "VillageFarmerGroup_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "VillageProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillageMapPoint" ADD CONSTRAINT "VillageMapPoint_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "VillageProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillageSource" ADD CONSTRAINT "VillageSource_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "VillageProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
