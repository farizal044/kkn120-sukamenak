export type ProfileSection = {
  title: string;
  paragraphs: string[];
};

export type ProfileMilestone = {
  date: string;
  title: string;
  description: string;
};

export type VillageFact = {
  label: string;
  value: string;
};

export type VillageSource = {
  title: string;
  url: string;
  publishedAt: string;
};

/**
 * Profil KKN tetap kosong sampai pengurus menyediakan konten yang terverifikasi.
 */
export const kknProfile: {
  sections: ProfileSection[];
  milestones: ProfileMilestone[];
} = {
  sections: [],
  milestones: [],
};

export const villageProfile: {
  summary: string;
  sections: ProfileSection[];
  facts: VillageFact[];
  sources: VillageSource[];
} = {
  summary:
    "Catatan blog Desa Sukamenak dari 2013 menyebut empat dusun: Sukamenak, Cimanggu I, Sukaasih, dan Cideres. Rincian batas wilayah dan potensi lahan beserta sumbernya tersedia di halaman Profil Desa.",
  sections: [
    {
      title: "Wilayah dan administrasi",
      paragraphs: [
        "Tulisan blog desa yang diterbitkan pada Maret 2013 mencatat luas wilayah 188,675 hektare dan empat dusun: Sukamenak, Cimanggu I, Sukaasih, serta Cideres. Sumber tersebut juga mencatat 13 RW dan 27 RT.",
        "Batas wilayah yang dicatat saat itu adalah Desa Sukaresik dan Desa Sukaratu di utara, Sungai Citanduy yang berbatasan dengan Kabupaten Ciamis di timur, Desa Tanjungmekar dan Desa Margamulya di selatan, serta Desa Margamulya dan Desa Cipondok di barat.",
      ],
    },
    {
      title: "Potensi lahan",
      paragraphs: [
        "Inventarisasi potensi desa yang dipublikasikan pada 2013 mencatat sekitar 73,3 hektare tanah sawah, 31,5 hektare perkebunan, 11,755 hektare lahan pekarangan, dan 0,856 hektare hutan bambu.",
        "Angka-angka ini merupakan catatan historis dari sumber yang dirujuk, bukan statistik terkini yang telah diverifikasi.",
      ],
    },
  ],
  facts: [
    { label: "Luas wilayah (catatan 2013)", value: "188,675 ha" },
    { label: "Administrasi (catatan 2013)", value: "4 dusun, 13 RW, 27 RT" },
    {
      label: "Dusun",
      value: "Sukamenak, Cimanggu I, Sukaasih, Cideres",
    },
    {
      label: "Batas utara (catatan 2013)",
      value: "Desa Sukaresik dan Desa Sukaratu",
    },
    {
      label: "Batas timur (catatan 2013)",
      value: "Sungai Citanduy, Kabupaten Ciamis",
    },
    {
      label: "Batas selatan (catatan 2013)",
      value: "Desa Tanjungmekar dan Desa Margamulya",
    },
    {
      label: "Batas barat (catatan 2013)",
      value: "Desa Margamulya dan Desa Cipondok",
    },
  ],
  sources: [
    {
      title: "Desa Sukamenak",
      url: "https://desasukamenak59.blogspot.com/2013/03/desa-sukamenak.html",
      publishedAt: "3 Maret 2013",
    },
    {
      title: "Panorama Desa Sukamenak",
      url: "https://desasukamenak59.blogspot.com/2013/03/panorama-desa-sukamenak.html",
      publishedAt: "3 Maret 2013",
    },
    {
      title: "Potensi Desa Sukamenak",
      url: "https://desasukamenak59.blogspot.com/2013/03/potensi-desa-sukamenak.html",
      publishedAt: "Maret 2013",
    },
  ],
};

export function hasProfileContent(profile: {
  sections: ProfileSection[];
}): boolean {
  return profile.sections.some(
    (section) => section.title.trim() && section.paragraphs.length > 0,
  );
}
