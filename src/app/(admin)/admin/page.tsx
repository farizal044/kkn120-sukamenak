import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarDays,
  FolderKanban,
  Images,
  MapPin,
  Sprout,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

type StatItem = {
  label: string;
  value: number;
  icon: LucideIcon;
  description: string;
};

export default async function AdminDashboardPage() {
  const session = await auth();
  const [
    programs,
    activities,
    media,
    members,
    villagePotentials,
    villageMapPoints,
    villageFarmerGroups,
  ] = await Promise.all([
    prisma.program.count(),
    prisma.activity.count(),
    prisma.mediaItem.count(),
    prisma.member.count(),
    prisma.villagePotential.count(),
    prisma.villageMapPoint.count(),
    prisma.villageFarmerGroup.count(),
  ]);

  const stats: StatItem[] = [
    {
      label: "Program Kerja",
      value: programs,
      icon: FolderKanban,
      description: "Total program kerja terdaftar",
    },
    {
      label: "Kegiatan",
      value: activities,
      icon: CalendarDays,
      description: "Total kegiatan terdokumentasi",
    },
    {
      label: "Media",
      value: media,
      icon: Images,
      description: "Total item galeri (semua status)",
    },
    {
      label: "Tim",
      value: members,
      icon: UserRound,
      description: "Total anggota tim terdaftar",
    },
    {
      label: "Potensi Desa",
      value: villagePotentials,
      icon: Sprout,
      description: "Total potensi desa terdaftar",
    },
    {
      label: "Titik Peta",
      value: villageMapPoints,
      icon: MapPin,
      description: "Total lokasi pada peta desa",
    },
    {
      label: "Kelompok Tani",
      value: villageFarmerGroups,
      icon: UsersRound,
      description: "Total kelompok tani terdaftar",
    },
  ];

  const totalContent = stats.reduce((total, item) => total + item.value, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl text-text-main sm:text-3xl">
          Selamat datang{session?.user?.name ? `, ${session.user.name}` : ""}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Ringkasan konten yang saat ini tersimpan di database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-text-muted">
                {stat.label}
              </CardTitle>
              <stat.icon
                className="size-4 text-brand-copper"
                aria-hidden="true"
              />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold text-text-main">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-text-muted">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {totalContent === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Belum ada konten</CardTitle>
            <CardDescription>
              Database masih kosong. Mulai dengan menambahkan program kerja,
              kegiatan, media, atau anggota tim melalui menu di samping.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/programs">Buka Program Kerja</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed bg-bg-secondary">
          <CardHeader>
            <CardTitle className="text-base">Konten aktif</CardTitle>
            <CardDescription>
              Perubahan yang disimpan melalui panel admin akan langsung
              ditampilkan pada halaman publik terkait.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
