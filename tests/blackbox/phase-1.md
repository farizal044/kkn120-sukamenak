# Blackbox Test Cases — Fase 1: Setup & Database

Pendekatan: aplikasi diperlakukan sebagai kotak hitam. Pengujian hanya mengakses
aplikasi lewat HTTP (`next start`) dan memeriksa artefak publik (HTML, CSS, bundle
client). Tidak ada import langsung ke modul internal aplikasi.

Prasyarat: `npm run build` sukses, lalu jalankan `npm run test:blackbox`.

| ID | Skenario | Langkah | Hasil yang Diharapkan | Otomatis |
|---|---|---|---|---|
| TC-P1-01 | Beranda tersedia | GET `/` | Status `200`, HTML memakai `lang="id"` | ✅ |
| TC-P1-02 | Metadata brand | GET `/` lalu cek `<title>` dan meta description | Memuat "KKN Sukamenak 120" dan "Universitas Siliwangi" | ✅ |
| TC-P1-03 | Design token PRD | Ambil semua file CSS dari HTML beranda | Token `--brand-slate`, `--brand-copper`, `--brand-gold`, `--bg-primary`, `--bg-secondary`, `--text-main`, `--text-muted` ada | ✅ |
| TC-P1-04 | Kebocoran secret DB/auth | Pindai seluruh file `.next/static` | `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, password DB tidak ditemukan | ✅ |
| TC-P1-05 | Nama variabel rahasia | Pindai seluruh file `.next/static` | `CLOUDINARY_API_SECRET`, `AUTH_SECRET`, `DIRECT_URL` tidak muncul | ✅ |
| TC-P1-06 | Font lama dihapus | GET `/` | Tidak ada referensi `geist` | ✅ |

## Verifikasi Infrastruktur (bukan blackbox UI)

| ID | Skenario | Perintah | Hasil yang Diharapkan |
|---|---|---|---|
| VR-P1-01 | Validasi schema Prisma | `npx prisma validate` | Schema valid |
| VR-P1-02 | Migrasi diterapkan | `npx prisma migrate deploy` | `0001_init` applied |
| VR-P1-03 | Struktur database | `npm run test:db` | 7 tabel (`User`, `Program`, `Activity`, `Outcome`, `Evidence`, `MediaItem`, `Member`), 4 enum, minimal 1 `SUPER_ADMIN` |
| VR-P1-04 | TypeScript | `npm run typecheck` | 0 error |
| VR-P1-05 | Production build | `npm run build` | Sukses |
