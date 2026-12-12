# Blackbox Test Cases — Fase 2: Auth & Layout Admin

Pendekatan: HTTP murni terhadap `next start`. Login dilakukan dengan meniru alur
Auth.js (CSRF token → POST callback credentials → cookie session), bukan dengan
memanggil fungsi internal aplikasi.

Prasyarat: `npm run build`, database terisi `SUPER_ADMIN`, `.env` berisi
`ADMIN_EMAIL` / `ADMIN_PASSWORD`.

| ID | Skenario | Langkah | Hasil yang Diharapkan | Otomatis |
|---|---|---|---|---|
| TC-P2-01 | Proteksi halaman admin | GET `/admin` tanpa cookie | Redirect `302/307` ke `/login` + `callbackUrl=/admin` | ✅ |
| TC-P2-02 | Proteksi API | GET `/api/upload` tanpa cookie | `401` JSON `{ error: "Unauthorized" }` | ✅ |
| TC-P2-03 | API tak dikenal | GET `/api/tidak-ada` tanpa cookie | `401` (middleware menang sebelum 404) | ✅ |
| TC-P2-04 | Bypass `/api/auth` | GET `/api/auth/session` & `/api/auth/providers` | `200`, provider `credentials` terdaftar | ✅ |
| TC-P2-05 | Form login | GET `/login` | `200`, ada input email, password, tombol "Masuk" | ✅ |
| TC-P2-06 | Login gagal | POST credentials password salah | Redirect error `CredentialsSignin`, tidak ada session | ✅ |
| TC-P2-07 | Login sukses | POST credentials benar | Session berisi `email`, `id`, `role=SUPER_ADMIN` | ✅ |
| TC-P2-08 | Dashboard | GET `/admin` dengan session | `200`, sapaan "Selamat datang" + statistik konten | ✅ |
| TC-P2-09 | Sidebar role-aware | GET `/admin` sebagai SUPER_ADMIN | Menu Dashboard, Program, Kegiatan, Media, Tim, Users tampil | ✅ |
| TC-P2-10 | Logout | POST `/api/auth/signout` lalu GET `/admin` | Session null, `/admin` kembali redirect ke login | ✅ |
| TC-P2-11 | Cookie HttpOnly | Inspeksi `Set-Cookie` saat login | `authjs.session-token` memiliki `HttpOnly` | ✅ |
| TC-P2-12 | Kebocoran password | GET `/login` | Password seed tidak muncul di HTML | ✅ |
| TC-P2-13 | Anti open redirect | Login dengan `callbackUrl` domain eksternal | URL redirect tidak mengarah ke domain eksternal | ✅ |
| TC-P2-14 | 404 kustom | GET `/halaman-tidak-ada` | `404` + teks "Halaman tidak ditemukan" | ✅ |

## Catatan hasil
- 14/14 test lulus.
- Build menghasilkan peringatan Edge Runtime dari `jose` (dependency `next-auth`),
  non-fatal dan tidak memengaruhi fungsi auth.
