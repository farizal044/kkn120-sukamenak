# Modul Profil Desa

Modul ini menambahkan halaman profil desa interaktif yang dikelola penuh dari
panel admin. Dirancang agar repo dapat di-fork sebagai baseline website profil
desa lain tanpa feature flag dan tanpa mengubah kode inti.

## Cakupan

- Identitas desa: nama, tagline, ringkasan, sejarah, visi, dan misi.
- Wilayah dan demografi: luas, penduduk, KK, dusun, RW/RT, dan batas wilayah.
- Statistik desa dengan kategori.
- Narasi profil berurutan.
- Potensi desa (pertanian, perkebunan, UMKM, dan lainnya) beserta komoditas,
  luas lahan, jumlah petani, dan produksi tahunan.
- Kelompok tani beserta foto, komoditas, anggota, dan lokasi.
- Titik peta interaktif (Leaflet + OpenStreetMap).
- Kontak dan media sosial desa.
- Sumber data dan catatan verifikasi.

## Model data

Profil desa adalah singleton dengan `id = "main"`. Semua konten anak memakai
`profileId` default `"main"` dan `onDelete: Cascade`.

| Model | Keterangan |
| --- | --- |
| `VillageProfile` | Identitas, wilayah, kontak, koordinat pusat peta |
| `VillageSection` | Narasi profil berurutan |
| `VillageStatistic` | Statistik dengan kategori |
| `VillagePotential` | Potensi dan data pertanian |
| `VillageFarmerGroup` | Kelompok tani |
| `VillageMapPoint` | Titik lokasi pada peta |
| `VillageSource` | Sumber data |

Enum baru: `VillageStatisticCategory`, `VillagePotentialCategory`, dan
`VillageMapCategory`.

Semua konten anak memiliki `published` dan `order`. Query publik di
`src/server/queries/village.ts` **wajib** memfilter `published: true`; jangan
menghapus filter tersebut saat menambah query baru.

## Rute

### Admin

| Rute | Fungsi |
| --- | --- |
| `/admin/village-profile` | Form profil desa (singleton) |
| `/admin/village-profile/sections` | Narasi profil |
| `/admin/village-profile/statistics` | Statistik desa |
| `/admin/village-profile/potentials` | Potensi desa |
| `/admin/village-profile/farmer-groups` | Kelompok tani |
| `/admin/village-profile/map-points` | Titik peta |
| `/admin/village-profile/sources` | Sumber data |

Sidebar admin menampilkan grup terpisah **Profil Desa** berdasarkan
`ADMIN_NAV` dengan `group: "village"` di `src/lib/constants.ts`.

### Publik

- `/profil-desa` menampilkan seluruh konten yang `published: true`, lengkap
  dengan navigasi anchor, peta interaktif, kartu potensi, kelompok tani, dan
  sumber data.
- Beranda menampilkan ringkasan desa dan maksimal tiga potensi terbaru.

## Keamanan dan validasi

- Semua server action di `src/server/actions/village.ts` memanggil
  `requireAdmin()`.
- Semua input divalidasi ulang di server dengan skema Zod dari
  `src/lib/validations/village.ts`.
- URL gambar hanya menerima Cloudinary, dan ID aset harus cocok dengan prefiks
  desa.
- Setelah mutasi, action memanggil `revalidateContent("village")` yang
  merevalidasi `/`, `/profil-desa`, dan seluruh rute admin desa.
- Aset Cloudinary lama dibersihkan saat diganti atau dihapus. Kegagalan
  pembersihan dikembalikan sebagai peringatan dan tidak membatalkan penyimpanan.

## Upload gambar

Endpoint: `POST /api/upload/village?asset=cover|potential|farmer-group|map-point`.

Prefiks public ID dan folder Cloudinary:

| Asset | Prefiks | Folder |
| --- | --- | --- |
| `cover` | `village-cover-` | `kkn-sukamenak-120/village/covers` |
| `potential` | `village-potential-` | `kkn-sukamenak-120/village/potentials` |
| `farmer-group` | `village-farmer-group-` | `kkn-sukamenak-120/village/farmer-groups` |
| `map-point` | `village-map-point-` | `kkn-sukamenak-120/village/map-points` |

Saat fork, ganti prefiks/folder di `src/lib/media.ts` dan
`src/lib/cloudinary.ts` bila ingin pemisahan aset antar desa.

## Peta

- Library: `leaflet@1.9.4` + `react-leaflet@4.2.1`.
- Peta publik dan pemilih koordinat admin dimuat client-only melalui
  `next/dynamic` dengan `ssr: false`.
- Marker memakai `CircleMarker` agar tidak bergantung pada aset ikon bawaan
  Leaflet yang sering bermasalah dengan bundler.
- `LocationPicker` di admin memakai tengah Indonesia sebagai fallback netral;
  tidak ada koordinat desa contoh yang di-hardcode.

## Migrasi dan seed

Migrasi bersifat aditif: `prisma/migrations/0009_village_profile/migration.sql`
dan `prisma/migrations/0010_village_farmer_group_photo/migration.sql`.

**Jangan** menjalankan `prisma migrate reset`. Terapkan ke database yang sudah
ada setelah backup dan review:

```bash
npm run db:deploy
```

Seed konten awal (idempotent, tidak menimpa data admin):

```bash
npm run db:seed:village
```

Data awal berasal dari `prisma/village-seed-data.ts`, dimigrasikan dari konten
statis lama. Seed membuat profil, dua narasi, delapan statistik, empat potensi,
dan tiga sumber. Titik peta dan kelompok tani sengaja kosong karena belum ada
koordinat/daftar terverifikasi.

Seed utama `npm run db:seed` tetap hanya membuat akun admin.

## Checklist fork desa baru

1. Ganti nama aplikasi, domain, dan metadata di `src/content/site.ts`,
   `package.json`, serta README.
2. Jalankan migrasi lalu seed desa.
3. Masuk ke `/admin/village-profile` dan lengkapi identitas, kontak, serta
   koordinat pusat peta.
4. Tambahkan statistik, potensi, kelompok tani, titik peta, dan sumber data.
5. Ganti gambar statis di `public/images` bila diperlukan.
6. Perbarui `prisma/village-seed-data.ts` agar fork berikutnya mendapat data
   awal yang sesuai.
7. Ganti prefiks/folder aset Cloudinary bila memakai akun berbeda.
8. Perbarui dokumentasi ini dan README.

## Verifikasi

```bash
npx prisma validate
npm run typecheck
npm run lint
npm run build
npm run test:db   # setelah migrasi diterapkan
```

Pemeriksaan manual:

- Profil tanpa data menampilkan empty state yang jelas.
- Menyembunyikan (`published: false`) statistik/potensi/titik membuat item
  hilang dari halaman publik setelah refresh.
- Peta dapat difilter per kategori dan daftar lokasi tetap dapat dibaca tanpa
  JavaScript peta.
- Unggah gambar desa berhasil dan aset lama terhapus saat diganti.
- Semua rute admin memerlukan login.
