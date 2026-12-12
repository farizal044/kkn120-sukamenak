import type { MetadataRoute } from "next";

import { siteConfig } from "@/content/site";
import { prisma } from "@/lib/prisma";

const publicPaths = [
  { path: "/", priority: 1 },
  { path: "/profil-kkn", priority: 0.8 },
  { path: "/profil-desa", priority: 0.8 },
  { path: "/program-kerja", priority: 0.9 },
  { path: "/kegiatan", priority: 0.9 },
  { path: "/timeline", priority: 0.7 },
  { path: "/hasil-dampak", priority: 0.8 },
  { path: "/dokumentasi", priority: 0.8 },
  { path: "/tim", priority: 0.7 },
  { path: "/kontak", priority: 0.6 },
] as const;

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, activities] = await Promise.all([
    prisma.program.findMany({
      select: { slug: true, updatedAt: true },
    }),
    prisma.activity.findMany({
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...publicPaths.map(({ path, priority }) => ({
      url: new URL(path, siteConfig.url).toString(),
      changeFrequency: "weekly" as const,
      priority,
    })),
    ...programs.map((program) => ({
      url: new URL(
        `/program-kerja/${encodeURIComponent(program.slug)}`,
        siteConfig.url,
      ).toString(),
      lastModified: program.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...activities.map((activity) => ({
      url: new URL(
        `/kegiatan/${encodeURIComponent(activity.slug)}`,
        siteConfig.url,
      ).toString(),
      lastModified: activity.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
