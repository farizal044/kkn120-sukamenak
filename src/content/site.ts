/**
 * Identitas situs. Hanya berisi fakta dari PRD/brief — bukan konten karangan.
 * Ringkasan desa dibiarkan kosong sampai teks resmi tersedia; halaman akan
 * menampilkan Empty State.
 */
export const siteConfig = {
  name: "KKN Sukamenak 120",
  shortName: "KKN 120",
  url: "https://kkn120-sukamenak.vercel.app",
  university: "Universitas Siliwangi",
  village: "Desa Sukamenak",
  description:
    "Website profil dan portofolio KKN Sukamenak 120 Universitas Siliwangi: program kerja, kegiatan, hasil, dan dokumentasi.",
  villageSummary: null as string | null,
};

export type PublicNavItem = {
  title: string;
  href: string;
};

export const PUBLIC_NAV: PublicNavItem[] = [
  { title: "Beranda", href: "/" },
  { title: "Profil KKN", href: "/profil-kkn" },
  { title: "Profil Desa", href: "/profil-desa" },
  { title: "Program Kerja", href: "/program-kerja" },
  { title: "Kegiatan", href: "/kegiatan" },
  { title: "Timeline", href: "/timeline" },
  { title: "Hasil & Dampak", href: "/hasil-dampak" },
  { title: "Dokumentasi", href: "/dokumentasi" },
  { title: "Tim", href: "/tim" },
  { title: "Kontak", href: "/kontak" },
];

export const PROFILE_NAV: PublicNavItem[] = PUBLIC_NAV.filter((item) =>
  item.href.startsWith("/profil"),
);

export const MAIN_NAV: PublicNavItem[] = PUBLIC_NAV.filter(
  (item) =>
    !item.href.startsWith("/profil") && item.href !== "/kontak",
);

export const NAVBAR_NAV: PublicNavItem[] = [
  ...MAIN_NAV,
  ...PROFILE_NAV.filter((item) => item.href === "/profil-desa"),
];
