import {
  CalendarRange,
  CalendarDays,
  FileCheck2,
  FolderKanban,
  Images,
  LayoutDashboard,
  PanelsTopLeft,
  Users,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { PermissionStatus, ProgramStatus, Role, Sector } from "@prisma/client";

export type AdminNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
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
