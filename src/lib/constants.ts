import {
  BarChart3,
  BookOpen,
  CalendarRange,
  CalendarDays,
  FileCheck2,
  FileText,
  FolderKanban,
  Images,
  LayoutDashboard,
  MapPin,
  MapPinned,
  PanelsTopLeft,
  Sprout,
  Users,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type {
  PermissionStatus,
  ProgramStatus,
  Role,
  Sector,
  VillageMapCategory,
  VillagePotentialCategory,
  VillageStatisticCategory,
} from "@prisma/client";

export type AdminNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
  group?: "village";
};

export const ADMIN_NAV: AdminNavItem[] = [
  { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { title: "Program Kerja", href: "/admin/programs", icon: FolderKanban },
  { title: "Timeline", href: "/admin/timeline", icon: CalendarRange },
  { title: "Kegiatan", href: "/admin/activities", icon: CalendarDays },
  { title: "Hasil & Dampak", href: "/admin/outcomes", icon: FileCheck2 },
  { title: "Media", href: "/admin/media", icon: Images },
  { title: "Tampilan Halaman", href: "/admin/pages", icon: PanelsTopLeft },
  { title: "Tim", href: "/admin/members", icon: UserRound },
  { title: "Users", href: "/admin/users", icon: Users, superAdminOnly: true },
  {
    title: "Profil Desa",
    href: "/admin/village-profile",
    icon: MapPinned,
    group: "village",
  },
  {
    title: "Statistik Desa",
    href: "/admin/village-profile/statistics",
    icon: BarChart3,
    group: "village",
  },
  {
    title: "Narasi Profil",
    href: "/admin/village-profile/sections",
    icon: FileText,
    group: "village",
  },
  {
    title: "Potensi Desa",
    href: "/admin/village-profile/potentials",
    icon: Sprout,
    group: "village",
  },
  {
    title: "Kelompok Tani",
    href: "/admin/village-profile/farmer-groups",
    icon: UsersRound,
    group: "village",
  },
  {
    title: "Titik Peta",
    href: "/admin/village-profile/map-points",
    icon: MapPin,
    group: "village",
  },
  {
    title: "Sumber Data",
    href: "/admin/village-profile/sources",
    icon: BookOpen,
    group: "village",
  },
];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
};

export const TEAM_MEMBER_ROLE_OPTIONS = [
  "DPL",
  "Pimpinan",
  "Steering committee",
  "Acara",
  "Logistik",
  "Konsumsi",
  "Pubdok",
  "Humas",
] as const;

export const DEPRECATED_TEAM_MEMBER_ROLES = ["Bendahara", "Sekretaris"] as const;

export function isDeprecatedTeamMemberRole(role: string): boolean {
  return DEPRECATED_TEAM_MEMBER_ROLES.some(
    (deprecatedRole) => deprecatedRole === role,
  );
}

export const TEAM_MEMBER_FILTERS = [
  { value: "ALL", label: "Semua" },
  { value: "DPL", label: "DPL" },
  { value: "Steering committee", label: "Steering committee" },
  { value: "Acara", label: "Acara" },
  { value: "Logistik", label: "Logistik" },
  { value: "Konsumsi", label: "Konsumsi" },
  { value: "Pubdok", label: "Pubdok" },
  { value: "Humas", label: "Humas" },
] as const;

export type TeamMemberFilter =
  (typeof TEAM_MEMBER_FILTERS)[number]["value"];

export function matchesTeamMemberFilter(
  role: string,
  filter: TeamMemberFilter,
): boolean {
  if (filter === "ALL") return true;
  return role === filter;
}

export const SECTOR_LABELS: Record<Sector, string> = {
  PENDIDIKAN_KESENIAN_OLAHRAGA: "Pendidikan",
  KESEHATAN: "Kesehatan",
  EKONOMI_UMKM: "Ekonomi & UMKM",
  TAMBAHAN: "Tambahan",
  INSIDENTAL: "Insidental",
};

export const SECTOR_OPTIONS = Object.keys(SECTOR_LABELS) as Sector[];

export const PROGRAM_STATUS_META: Record<
  ProgramStatus,
  { label: string; className: string }
> = {
  PLANNED: {
    label: "Direncanakan",
    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
  ONGOING: {
    label: "Sedang Berjalan",
    className: "border-brand-copper/30 bg-brand-copper/15 text-[#8a5f40]",
  },
  COMPLETED: {
    label: "Selesai",
    className: "border-brand-slate/20 bg-brand-slate/10 text-brand-slate",
  },
};

export const PERMISSION_STATUS_META: Record<
  PermissionStatus,
  { label: string; className: string }
> = {
  APPROVED: {
    label: "Disetujui (tampil publik)",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  RESTRICTED: {
    label: "Dibatasi (tidak tampil publik)",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
};

export const VILLAGE_STATISTIC_CATEGORY_LABELS: Record<
  VillageStatisticCategory,
  string
> = {
  UMUM: "Umum",
  KEPENDUDUKAN: "Kependudukan",
  WILAYAH: "Wilayah",
  PERTANIAN: "Pertanian",
  EKONOMI: "Ekonomi",
  SARANA: "Sarana & Prasarana",
};

export const VILLAGE_STATISTIC_CATEGORY_OPTIONS = Object.keys(
  VILLAGE_STATISTIC_CATEGORY_LABELS,
) as VillageStatisticCategory[];

export const VILLAGE_POTENTIAL_CATEGORY_LABELS: Record<
  VillagePotentialCategory,
  string
> = {
  PERTANIAN: "Pertanian",
  PERKEBUNAN: "Perkebunan",
  PETERNAKAN: "Peternakan",
  PERIKANAN: "Perikanan",
  UMKM: "UMKM",
  WISATA: "Wisata",
  SUMBER_DAYA_ALAM: "Sumber Daya Alam",
  LAINNYA: "Lainnya",
};

export const VILLAGE_POTENTIAL_CATEGORY_OPTIONS = Object.keys(
  VILLAGE_POTENTIAL_CATEGORY_LABELS,
) as VillagePotentialCategory[];

export const VILLAGE_MAP_CATEGORY_LABELS: Record<VillageMapCategory, string> = {
  KANTOR_DESA: "Kantor Desa",
  PENDIDIKAN: "Pendidikan",
  KESEHATAN: "Kesehatan",
  IBADAH: "Ibadah",
  PERTANIAN: "Pertanian",
  UMKM: "UMKM",
  WISATA: "Wisata",
  SARANA_UMUM: "Sarana Umum",
  LAINNYA: "Lainnya",
};

export const VILLAGE_MAP_CATEGORY_OPTIONS = Object.keys(
  VILLAGE_MAP_CATEGORY_LABELS,
) as VillageMapCategory[];

export const VILLAGE_MAP_CATEGORY_COLORS: Record<VillageMapCategory, string> = {
  KANTOR_DESA: "#2B4C59",
  PENDIDIKAN: "#3B6B8A",
  KESEHATAN: "#3F7D6D",
  IBADAH: "#7A5C8E",
  PERTANIAN: "#5B7F3A",
  UMKM: "#B07A45",
  WISATA: "#B8863B",
  SARANA_UMUM: "#5B6B73",
  LAINNYA: "#64748B",
};

export const PUBLISHED_STATUS_META: Record<
  "PUBLISHED" | "HIDDEN",
  { label: string; className: string }
> = {
  PUBLISHED: {
    label: "Tampil publik",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  HIDDEN: {
    label: "Disembunyikan",
    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
};
