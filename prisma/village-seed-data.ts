import type {
  VillageMapCategory,
  VillagePotentialCategory,
  VillageStatisticCategory,
} from "@prisma/client";

/**
 * Data awal Profil Desa yang dimigrasikan dari konten statis
 * `src/content/profile.ts` (catatan blog Desa Sukamenak, Maret 2013).
 *
 * Angka dan batas wilayah bersifat historis. Perbarui melalui panel admin
 * setelah ada verifikasi dari pemerintah desa.
 */
export const VILLAGE_ID = "main";

export const villageProfileSeed = {
  id: VILLAGE_ID,
  name: "Desa Sukamenak",
  tagline: "Profil historis desa berdasarkan catatan tahun 2013",
  summary:
    "Catatan blog Desa Sukamenak dari 2013 menyebut empat dusun: Sukamenak, Cimanggu I, Sukaasih, dan Cideres. Rincian batas wilayah dan potensi lahan beserta sumbernya tersedia di halaman Profil Desa.",
  history: null,
  vision: null,
  mission: [],
  address: null,
  phone: null,
  email: null,
  instagramUrl: null,
  facebookUrl: null,
  youtubeUrl: null,
  areaHectare: 188.675,
  population: null,
  households: null,
  hamlets: ["Sukamenak", "Cimanggu I", "Sukaasih", "Cideres"],
  rwCount: 13,
  rtCount: 27,
  boundaryNorth: "Desa Sukaresik dan Desa Sukaratu",
  boundaryEast: "Sungai Citanduy, Kabupaten Ciamis",
  boundarySouth: "Desa Tanjungmekar dan Desa Margamulya",
  boundaryWest: "Desa Margamulya dan Desa Cipondok",
  latitude: null,
  longitude: null,
  defaultZoom: 13,
  coverUrl: null,
  coverCloudinaryId: null,
  sourceNotes:
    "Informasi ini dirangkum dari tulisan blog Desa Sukamenak yang diterbitkan pada Maret 2013. Data wilayah dan potensi tersebut bersifat historis dan belum diverifikasi sebagai kondisi terbaru; konfirmasikan kepada pemerintah desa untuk angka terkini.",
};

type SectionSeed = {
  id: string;
  title: string;
  content: string;
  order: number;
  published: boolean;
};

export const villageSectionSeeds: SectionSeed[] = [
  {
    id: "seed-village-section-wilayah",
    title: "Wilayah dan administrasi",
    content: [
      "Tulisan blog desa yang diterbitkan pada Maret 2013 mencatat luas wilayah 188,675 hektare dan empat dusun: Sukamenak, Cimanggu I, Sukaasih, serta Cideres. Sumber tersebut juga mencatat 13 RW dan 27 RT.",
      "Batas wilayah yang dicatat saat itu adalah Desa Sukaresik dan Desa Sukaratu di utara, Sungai Citanduy yang berbatasan dengan Kabupaten Ciamis di timur, Desa Tanjungmekar dan Desa Margamulya di selatan, serta Desa Margamulya dan Desa Cipondok di barat.",
    ].join("\n"),
    order: 0,
    published: true,
  },
  {
    id: "seed-village-section-potensi-lahan",
    title: "Potensi lahan",
    content: [
      "Inventarisasi potensi desa yang dipublikasikan pada 2013 mencatat sekitar 73,3 hektare tanah sawah, 31,5 hektare perkebunan, 11,755 hektare lahan pekarangan, dan 0,856 hektare hutan bambu.",
      "Angka-angka ini merupakan catatan historis dari sumber yang dirujuk, bukan statistik terkini yang telah diverifikasi.",
    ].join("\n"),
    order: 1,
    published: true,
  },
];

type StatisticSeed = {
  id: string;
  label: string;
  value: string;
  unit: string | null;
  category: VillageStatisticCategory;
  order: number;
  published: boolean;
};

export const villageStatisticSeeds: StatisticSeed[] = [
  {
    id: "seed-village-stat-area",
    label: "Luas Wilayah",
    value: "188,675",
    unit: "ha",
    category: "WILAYAH",
    order: 0,
    published: true,
  },
  {
    id: "seed-village-stat-hamlets",
    label: "Jumlah Dusun",
    value: "4",
    unit: "dusun",
    category: "WILAYAH",
    order: 1,
    published: true,
  },
  {
    id: "seed-village-stat-rw",
    label: "Jumlah RW",
    value: "13",
    unit: "RW",
    category: "WILAYAH",
    order: 2,
    published: true,
  },
  {
    id: "seed-village-stat-rt",
    label: "Jumlah RT",
    value: "27",
    unit: "RT",
    category: "WILAYAH",
    order: 3,
    published: true,
  },
  {
    id: "seed-village-stat-sawah",
    label: "Tanah Sawah",
    value: "73,3",
    unit: "ha",
    category: "PERTANIAN",
    order: 4,
    published: true,
  },
  {
    id: "seed-village-stat-perkebunan",
    label: "Perkebunan",
    value: "31,5",
    unit: "ha",
    category: "PERTANIAN",
    order: 5,
    published: true,
  },
  {
    id: "seed-village-stat-pekarangan",
    label: "Lahan Pekarangan",
    value: "11,755",
    unit: "ha",
    category: "PERTANIAN",
    order: 6,
    published: true,
  },
  {
    id: "seed-village-stat-bambu",
    label: "Hutan Bambu",
    value: "0,856",
    unit: "ha",
    category: "PERTANIAN",
    order: 7,
    published: true,
  },
];

type PotentialSeed = {
  id: string;
  title: string;
  category: VillagePotentialCategory;
  description: string;
  commodities: string[];
  landAreaHectare: number | null;
  farmerCount: number | null;
  annualProduction: number | null;
  productionUnit: string | null;
  imageUrl: string | null;
  imageCloudinaryId: string | null;
  order: number;
  published: boolean;
};

export const villagePotentialSeeds: PotentialSeed[] = [
  {
    id: "seed-village-potential-sawah",
    title: "Tanah Sawah",
    category: "PERTANIAN",
    description:
      "Catatan potensi desa tahun 2013 menyebut sekitar 73,3 hektare tanah sawah. Luas dan produktivitas terkini perlu diverifikasi bersama pemerintah desa.",
    commodities: ["Padi"],
    landAreaHectare: 73.3,
    farmerCount: null,
    annualProduction: null,
    productionUnit: null,
    imageUrl: null,
    imageCloudinaryId: null,
    order: 0,
    published: true,
  },
  {
    id: "seed-village-potential-perkebunan",
    title: "Perkebunan",
    category: "PERKEBUNAN",
    description:
      "Inventarisasi tahun 2013 mencatat sekitar 31,5 hektare lahan perkebunan. Komoditas dan pengelolaan terkini belum tercatat dalam sumber awal.",
    commodities: [],
    landAreaHectare: 31.5,
    farmerCount: null,
    annualProduction: null,
    productionUnit: null,
    imageUrl: null,
    imageCloudinaryId: null,
    order: 1,
    published: true,
  },
  {
    id: "seed-village-potential-pekarangan",
    title: "Lahan Pekarangan",
    category: "LAINNYA",
    description:
      "Sumber tahun 2013 mencatat sekitar 11,755 hektare lahan pekarangan yang berpotensi dimanfaatkan untuk tanaman pangan dan usaha rumah tangga.",
    commodities: [],
    landAreaHectare: 11.755,
    farmerCount: null,
    annualProduction: null,
    productionUnit: null,
    imageUrl: null,
    imageCloudinaryId: null,
    order: 2,
    published: true,
  },
  {
    id: "seed-village-potential-bambu",
    title: "Hutan Bambu",
    category: "SUMBER_DAYA_ALAM",
    description:
      "Catatan tahun 2013 menyebut sekitar 0,856 hektare hutan bambu. Potensi ini dapat menjadi bahan baku kerajinan dan kebutuhan konstruksi lokal.",
    commodities: ["Bambu"],
    landAreaHectare: 0.856,
    farmerCount: null,
    annualProduction: null,
    productionUnit: null,
    imageUrl: null,
    imageCloudinaryId: null,
    order: 3,
    published: true,
  },
];

type MapPointSeed = {
  id: string;
  name: string;
  category: VillageMapCategory;
  description: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  imageCloudinaryId: string | null;
  order: number;
  published: boolean;
};

// Koordinat belum tersedia dari sumber yang terverifikasi, sehingga seed
// sengaja tidak membuat titik peta contoh. Tambahkan melalui panel admin.
export const villageMapPointSeeds: MapPointSeed[] = [];

type SourceSeed = {
  id: string;
  title: string;
  url: string;
  publishedAt: string | null;
  order: number;
  published: boolean;
};

export const villageSourceSeeds: SourceSeed[] = [
  {
    id: "seed-village-source-profil",
    title: "Desa Sukamenak",
    url: "https://desasukamenak59.blogspot.com/2013/03/desa-sukamenak.html",
    publishedAt: "3 Maret 2013",
    order: 0,
    published: true,
  },
  {
    id: "seed-village-source-panorama",
    title: "Panorama Desa Sukamenak",
    url: "https://desasukamenak59.blogspot.com/2013/03/panorama-desa-sukamenak.html",
    publishedAt: "3 Maret 2013",
    order: 1,
    published: true,
  },
  {
    id: "seed-village-source-potensi",
    title: "Potensi Desa Sukamenak",
    url: "https://desasukamenak59.blogspot.com/2013/03/potensi-desa-sukamenak.html",
    publishedAt: "Maret 2013",
    order: 2,
    published: true,
  },
];
