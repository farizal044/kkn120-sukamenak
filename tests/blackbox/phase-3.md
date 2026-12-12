# Blackbox Test Cases — Fase 3: CRUD Admin

Pendekatan: aplikasi dijalankan lewat `next start` dan diuji dari luar. Alur CRUD
utama dieksekusi melalui browser sungguhan (Microsoft Edge yang dikendalikan
`playwright-core`), sehingga Server Action, validasi form, toast, dialog
konfirmasi, dan revalidasi teruji end-to-end. Proteksi API diuji lewat HTTP
murni. Fixture media dan paginasi dibuat langsung di database hanya untuk data
yang tidak dapat dibuat lewat UI tanpa kredensial Cloudinary.

Prasyarat: `npm run build`, database terisi `SUPER_ADMIN`, `.env` berisi
`ADMIN_EMAIL` / `ADMIN_PASSWORD`. Semua data uji berprefix `E2E <timestamp>` dan
dibersihkan otomatis di hook `after`.

| ID | Skenario | Langkah | Hasil yang Diharapkan | Otomatis |
|---|---|---|---|---|
| TC-P3-01 | Proteksi seluruh route admin | GET 11 route `/admin/*` tanpa cookie | Semua redirect `302/307` ke `/login` dengan `callbackUrl` | ✅ |
| TC-P3-02 | Proteksi upload & degradasi Cloudinary | POST `/api/upload` dan `/api/upload/member-photo` tanpa cookie; ulangi dengan session | Tanpa session `401`; dengan session `503` atau signature valid untuk image-only | ✅ |
| TC-P3-SEO-01 | Metadata mesin pencari | GET `/robots.txt`, `/sitemap.xml`, dan beranda | Sitemap hanya berisi URL publik; robots dan logo website tersedia | ✅ |
| TC-P3-03 | Halaman daftar 5 entitas | Buka program, kegiatan, media, tim, users | Semua `200`, tombol tambah & tabel tampil | ✅ |
| TC-P3-04 | Validasi form program | Submit form kosong | Pesan error nama, deskripsi, tujuan, sasaran tampil; tetap di halaman form | ✅ |
| TC-P3-05 | Create program | Isi nama, sektor, status, deskripsi, 2 tujuan, 2 sasaran | Toast sukses, redirect ke daftar, baris baru + badge sektor/status tampil | ✅ |
| TC-P3-06 | Search & update program | Cari nama, kosongkan, klik edit, ubah nama | Filter "1 data cocok"; toast update; nama & slug lama hilang dari tabel | ✅ |
| TC-P3-07 | Create kegiatan + relasi program | Isi judul, tanggal, kategori, lokasi, deskripsi, pilih program | Toast sukses, baris kegiatan + lokasi tampil | ✅ |
| TC-P3-08 | Update kegiatan | Edit judul, kategori, lokasi | Toast update; judul, kategori, dan lokasi baru tampil | ✅ |
| TC-P3-09 | Create/update anggota tim | Pilih foto untuk upload atau isi URL Cloudinary, pilih Bendahara dan visibilitas tampil, lalu ubah peran menjadi Sekretaris | Kontrol upload tersedia; form tidak meminta nama; identitas tabel dan peran tersimpan | ✅ |
| TC-P3-10 | Role ADMIN terbatas | Buat user ADMIN, login di context terpisah | Menu Users tidak tampil; tombol Keluar mengakhiri sesi dan mengalihkan ke `/login`; akses `/admin/users` dialihkan ke `/admin` | ✅ |
| TC-P3-11 | Proteksi hapus akun sendiri | Super Admin konfirmasi hapus akun seed | Toast "Tidak dapat menghapus akun sendiri."; akun tetap ada | ✅ |
| TC-P3-12 | Update & delete media | Fixture media `APPROVED`, edit judul, hapus via dialog | Toast update/hapus; row hilang dari tabel dan database | ✅ |
| TC-P3-13 | Upload tanpa kredensial | Pilih file PNG di form media baru | Toast/inline error "Upload dinonaktifkan...", tombol simpan tetap nonaktif | ✅ (skip otomatis bila Cloudinary dikonfigurasi) |
| TC-P3-14 | Delete kegiatan, program, tim, user | Konfirmasi hapus tiap entitas lewat dialog | Toast hapus; baris hilang setelah reload | ✅ |
| TC-P3-15 | Paginasi DataTable | Seed 11 anggota, buka halaman tim | "Halaman 1 / 2", tombol Berikutnya → "Halaman 2 / 2" | ✅ |

## Catatan hasil
- Hasil terdahulu: 15/15 test Fase 3 lulus; total suite Fase 1–3 = 35/35 lulus.
- Test robots/sitemap dan upload foto anggota ditambahkan; jalankan ulang suite
  untuk memverifikasi perubahan terbaru.
- `CLOUDINARY_*` masih kosong, sehingga upload nyata ke Cloudinary belum dapat
  diuji. Perilaku yang diverifikasi adalah degradasi anggun (`503` + pesan jelas)
  dan tombol simpan yang tetap terkunci. Setelah kredensial diisi, test TC-P3-02
  otomatis memeriksa signature media dan foto anggota, sedangkan TC-P3-13
  dilewati.
- `playwright-core` ditambahkan sebagai devDependency dan memakai Edge sistem;
  tidak ada browser Playwright yang diunduh.
- Build tetap mengeluarkan peringatan Edge Runtime non-fatal dari `jose`.
