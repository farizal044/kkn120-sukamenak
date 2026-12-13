# Blackbox Test Cases — Fase 4: Halaman Publik

Pendekatan: aplikasi dijalankan lewat `next start` (dist hasil `npm run build:test`
pada `.next-test`) dan diuji dari luar. Konten dan filter privasi diverifikasi
lewat HTTP murni; interaksi klien (filter sektor, lightbox, menu seluler,
responsivitas, alur admin → publik) diuji dengan Microsoft Edge melalui
`playwright-core`.

Fixture program, kegiatan, media, anggota, dan hasil dibuat langsung di database
dengan prefix unik `E2E P4 <timestamp>` lalu dibersihkan pada hook `after`.
Pembuatan langsung dipakai agar kedua belah filter privasi dapat diuji
(`APPROVED` vs `RESTRICTED`, `verified` vs belum, `published` vs tersembunyi)
tanpa bergantung pada UI admin. Khusus alur revalidasi (TC-P4-13), data dibuat
dan dihapus melalui UI admin sungguhan.

Prasyarat: `npm run build:test`, database terisi `SUPER_ADMIN`, `.env` berisi
`ADMIN_EMAIL` / `ADMIN_PASSWORD`, dan Microsoft Edge terpasang di Windows.

| ID | Skenario | Langkah | Hasil yang Diharapkan | Otomatis |
|---|---|---|---|---|
| TC-P4-01 | Semua route publik tersedia | GET `/`, `/profil-kkn`, `/profil-desa`, `/program-kerja`, detail program, `/kegiatan`, detail kegiatan, `/timeline`, `/hasil-dampak`, `/dokumentasi`, `/tim`, `/kontak` | Semua `200`, setiap halaman memuat `<header>`, `<footer>`, dan brand "KKN Sukamenak 120" | ✅ |
| TC-P4-02 | Beranda | GET `/` | Hero tampil, kategori program termasuk Pendidikan, Tambahan, dan Insidental, ringkasan desa dari sumber bertanggal 2013 dan tautan ke profil desa, program terbaru tampil, media `APPROVED` tampil, media `RESTRICTED` tidak tampil | ✅ |
| TC-P4-03 | Filter kategori program | Buka `/program-kerja`, klik "Tambahan" → "Insidental" → "Kesehatan" → "Ekonomi & UMKM" → "Semua" | Program sesuai kategori tampil, program kategori lain tersembunyi, semua program muncul lagi pada "Semua" | ✅ |
| TC-P4-04 | Detail program & privasi | GET detail program fixture; GET slug yang tidak ada | Tujuan, sasaran, kegiatan, hasil `verified` + bukti, dan media `APPROVED` tampil; hasil belum verifikasi dan media `RESTRICTED` tidak tampil; slug tidak valid menampilkan halaman "Halaman tidak ditemukan" tanpa konten program | ✅ |
| TC-P4-05 | Kegiatan & timeline | GET `/kegiatan` dan `/timeline` | Kedua kegiatan fixture tampil; kartu menautkan ke detail kegiatan; timeline dikelompokkan per bulan dan urut kronologis (Februari sebelum Maret) | ✅ |
| TC-P4-06 | Hasil & dampak | GET `/hasil-dampak` | Hanya hasil `verified` + bukti pendukung yang tampil; hasil belum diverifikasi tidak tampil | ✅ |
| TC-P4-07 | Tim: foto utuh & filter kategori | GET `/tim`; periksa filter kategori | Card hanya menampilkan foto anggota yang eligible; filter Pimpinan, Bendahara, dan Sekretaris tidak ada; DPL dan Steering committee tetap dapat difilter | ✅ |
| TC-P4-08 | Dokumentasi & lightbox | GET `/dokumentasi`; buka media, klik "Media berikutnya" lalu "Media sebelumnya" | Hanya media `APPROVED` tampil; dialog lightbox terbuka; judul media berubah saat navigasi dan kembali ke media pertama | ✅ |
| TC-P4-09 | Profil desa bersumber; profil KKN & kontak tanpa data dummy | GET `/profil-kkn`, `/profil-desa`, `/kontak` | Profil desa menampilkan fakta dan sumber blog tahun 2013 dengan catatan historis; profil KKN dan kontak tetap menampilkan Empty State | ✅ |
| TC-P4-10 | Atribut `alt` gambar | Pindai seluruh `<img>` pada beranda, dokumentasi, tim, dan detail program | Setiap `<img>` memiliki `alt` tidak kosong | ✅ |
| TC-P4-11 | Metadata per halaman | GET daftar program, detail program, kontak | `<title>` sesuai template `… | KKN Sukamenak 120` | ✅ |
| TC-P4-12 | Responsif & menu seluler | Ukur `scrollWidth − innerWidth` pada 360/768/1440 untuk beranda, program, dokumentasi; buka menu seluler di 360px | Tidak ada overflow horizontal (≤ 1px); dialog menu tampil dan memuat tautan navigasi | ✅ |
| TC-P4-13 | Admin → publik (revalidatePath) | Login, buat program via form admin, GET daftar & detail publik, lalu hapus via UI | Program baru langsung tampil di daftar dan detail publik; setelah dihapus, program hilang dari publik dan database | ✅ |
| TC-P4-14 | Detail kegiatan | GET detail kegiatan fixture; GET slug kegiatan yang tidak ada | Judul, deskripsi lengkap, tanggal, lokasi, dan program terkait tampil; metadata judul benar; slug tidak valid menampilkan "Halaman tidak ditemukan" tanpa konten kegiatan | ✅ |

## Catatan hasil

- 14/14 test Fase 4 lulus. Total suite Fase 1–4 = **48 lulus, 1 dilewati, 0 gagal**
  dari 49 test (TC-P3-13 dilewati karena `CLOUDINARY_*` belum diisi).
- Seluruh query publik terpusat di `src/server/queries/public.ts` dengan filter
  privasi wajib: media `permissionStatus: "APPROVED"`, hasil `verified: true`,
  anggota `published: true`. Fixture negatif membuktikan filter ini bekerja,
  bukan sekadar ada di kode.
- **Status HTTP untuk slug tidak valid:** PRD §8 mewajibkan `loading.tsx` +
  Skeleton di setiap route publik. Suspense boundary tersebut membuat Next.js
  mengirim shell `200` sebelum `notFound()` selesai dirender, sehingga status
  tidak bisa `404` untuk segmen dinamis (diverifikasi: tanpa `loading.tsx`
  status menjadi `404`). Test memverifikasi perilaku yang dilihat pengguna —
  halaman "Halaman tidak ditemukan" tampil dan tidak ada konten program —
  serta menerima status `200`/`404`.
- `next/image` hanya dipakai untuk URL Cloudinary; URL luar host menampilkan
  fallback inisial/ikon sehingga tidak ada `<img>` tanpa `alt`.
- Test suite dijalankan serial (`--test-concurrency=1`) karena semua fase
  memakai satu database; eksekusi paralel sebelumnya membuat fixture Fase 4
  terbaca oleh selector tabel admin Fase 3.
- `playwright-core` memakai Edge sistem; tidak ada unduhan browser Playwright.
- Build pengujian memakai `NEXT_DIST_DIR=.next-test` agar tidak bertabrakan
  dengan dev server pengguna yang menulis `.next`.
