export const PUBLIC_PAGE_APPEARANCES = {
  home: {
    label: "Beranda",
    href: "/",
    eyebrow: "",
    title: "KKN Sukamenak 120",
    subtitle:
      "Website profil dan portofolio KKN Sukamenak 120 Universitas Siliwangi: program kerja, kegiatan, hasil, dan dokumentasi.",
  },
  "profil-kkn": {
    label: "Profil KKN",
    href: "/profil-kkn",
    eyebrow: "Profil",
    title: "Profil KKN Sukamenak 120",
    subtitle:
      "Informasi mengenai pelaksanaan KKN Sukamenak 120 Universitas Siliwangi.",
  },
  "profil-desa": {
    label: "Profil Desa",
    href: "/profil-desa",
    eyebrow: "Profil",
    title: "Profil Desa Sukamenak",
    subtitle:
      "Gambaran umum desa yang menjadi lokasi pelaksanaan KKN Sukamenak 120.",
  },
  "program-kerja": {
    label: "Program Kerja",
    href: "/program-kerja",
    eyebrow: "Program Kerja",
    title: "Program Kerja KKN Sukamenak 120",
    subtitle:
      "Telusuri program berdasarkan kategori. Setiap program memuat tujuan, sasaran, kegiatan, dan dokumentasi terkait.",
  },
  kegiatan: {
    label: "Kegiatan",
    href: "/kegiatan",
    eyebrow: "Kegiatan",
    title: "Kegiatan KKN Sukamenak 120",
    subtitle:
      "Catatan kegiatan yang dilaksanakan oleh tim, diurutkan dari yang terbaru.",
  },
  timeline: {
    label: "Timeline",
    href: "/timeline",
    eyebrow: "Timeline",
    title: "Linimasa Program Kerja",
    subtitle:
      "Jadwal program kerja KKN Sukamenak 120, diurutkan berdasarkan tanggal rencana dan status pelaksanaannya.",
  },
  "hasil-dampak": {
    label: "Hasil & Dampak",
    href: "/hasil-dampak",
    eyebrow: "Hasil & Dampak",
    title: "Hasil yang Terverifikasi",
    subtitle:
      "Hanya hasil yang telah diverifikasi yang ditampilkan, lengkap dengan bukti pendukung.",
  },
  dokumentasi: {
    label: "Dokumentasi",
    href: "/dokumentasi",
    eyebrow: "Dokumentasi",
    title: "Galeri Dokumentasi",
    subtitle:
      "Hanya media berstatus disetujui yang ditampilkan. Klik media untuk membuka tampilan penuh.",
  },
  tim: {
    label: "Tim",
    href: "/tim",
    eyebrow: "Tim",
    title: "Tim KKN Sukamenak 120",
    subtitle:
      "Anggota kelompok yang terlibat dalam pelaksanaan program KKN.",
  },
  kontak: {
    label: "Kontak",
    href: "/kontak",
    eyebrow: "Kontak",
    title: "Hubungi Kami",
    subtitle:
      "Kanal komunikasi resmi KKN Sukamenak 120 akan ditampilkan di halaman ini.",
  },
} as const;

export type PublicPageKey = keyof typeof PUBLIC_PAGE_APPEARANCES;

export const PUBLIC_PAGE_KEYS = Object.keys(
  PUBLIC_PAGE_APPEARANCES,
) as PublicPageKey[];

export function isPublicPageKey(value: string): value is PublicPageKey {
  return Object.prototype.hasOwnProperty.call(PUBLIC_PAGE_APPEARANCES, value);
}
