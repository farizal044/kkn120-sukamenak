# Plan Implementasi — Website Profil KKN Sukamenak 120

> Dokumen acuan eksekusi. Sumber kebenaran tunggal: [`prd.md`](./prd.md) v2.0.
> Jika ada konflik antara plan ini dan PRD, **PRD menang**. Plan ini tidak menambah fitur, halaman, atau tabel di luar PRD.

---

## 1. Status Saat Ini (per 2026-12-12)

| Item | Kondisi |
|---|---|
| `prd.md` | Ada di root, lengkap (294 baris) |
| Scaffold Next.js | Di root — Next **14.2.35**, TypeScript, Tailwind 3.4, App Router, `src/` |
| `node_modules` | Terpasang (492 paket) |
| Prisma | **6.19.3** (CLI + client), schema PRD, migration `0001_init` |
| Database Supabase | **Terhubung & termigrasi**, seed `SUPER_ADMIN` selesai |
| shadcn/ui | Terpasang (Tailwind 3 compatible), 18 komponen |
| NextAuth / Cloudinary | NextAuth terpasang (Fase 2); Cloudinary belum dikonfigurasi (kredensial kosong) |
| Fase 1 | **Selesai** — build, typecheck, blackbox 6/6 lulus |
| Fase 2 | **Selesai** — auth, login, admin shell, blackbox 14/14 lulus |
| Fase 3 | **Selesai** — CRUD admin, upload graceful, blackbox 15/15 lulus |
| Fase 4 | **Selesai** — halaman publik, privasi terfilter, blackbox 14/14 lulus |

**Langkah berikutnya:** Seluruh fase selesai — siap verifikasi akhir & deploy.

---

## 2. Keputusan Teknis (mengikat)

| # | Keputusan | Alasan |
|---|---|---|
| D1 | Next.js **14.2.33** (pin), App Router, `src/`, alias `@/*` | Sesuai PRD & scaffold yang sudah ada |
| D2 | NextAuth **v5** (`next-auth@beta`), Credentials, **JWT session**, tanpa Prisma Adapter | Schema PRD tidak punya tabel `Account`/`Session`/`VerificationToken` |
| D3 | Split config: `src/auth.config.ts` (edge-safe) + `src/auth.ts` (Prisma + bcrypt) | Prisma & bcrypt tidak bisa jalan di Edge Runtime middleware |
| D4 | `bcryptjs` (pure JS), bukan `bcrypt` native | Menghindari gagal build native di Windows/Vercel |
| D5 | Role-based guard: `requireAdmin()` untuk semua CRUD, `requireSuperAdmin()` untuk Users | FR sitemap: `users/` hanya Super Admin |
| D6 | Tambah route `/admin/members` untuk CRUD Tim | FR-18 & FR-19 mewajibkan CRUD Tim; sitemap belum mencantumkannya. **Bukan fitur baru**, hanya route yang diperlukan FR |
| D7 | Migrasi: generate SQL offline (`prisma migrate diff`), `migrate deploy` setelah `.env` terisi | Supabase belum tersedia saat mulai; `prisma generate` tetap bisa jalan |
| D8 | Upload: signature dibuat di server (`/api/upload`), file dikirim browser langsung ke Cloudinary | FR-20; secret tidak pernah ke client |
| D9 | Data table: TanStack Table **client-side** (search + pagination), data di-fetch Server Component | Cukup untuk volume data KKN; mengurangi kompleksitas |
| D10 | Hapus Media hanya menghapus row DB; **tidak** memanggil Cloudinary destroy | Tidak diatur PRD (anti-halusinasi) |
| D11 | `revalidatePath` terpusat di helper `revalidateContent(entity)` | Konsistensi FR-21 |
| D12 | Query publik hanya lewat `src/server/queries/*`, filter privasi di-hardcode di sana | Satu titik enforcement, tidak bisa terlewat |
| D13 | Tanpa data dummy: semua halaman publik punya Empty State | Prinsip anti-halusinasi PRD §1.1 |
| D14 | **Dilarang menggunakan `any`** (termasuk `as any`, `@ts-ignore`, `@ts-expect-error` untuk menutupi error) | Type-safety ketat. Gunakan `unknown` + type narrowing, generic, `satisfies`, tipe Prisma (`Prisma.ProgramWhereInput`, dll), dan `z.infer<typeof schema>` |

---

## 3. Environment Variables

`.env.example` (di-commit) — `.env` (tidak di-commit, ada di `.gitignore`):

```env
# Supabase (pooler untuk runtime, direct untuk migrasi)
DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"

# Auth.js v5
AUTH_SECRET="<openssl rand -base64 32>"
AUTH_TRUST_HOST=true

# Cloudinary (SECRET hanya server-side, dilarang pakai prefix NEXT_PUBLIC_)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Seed admin awal
ADMIN_EMAIL=""
ADMIN_PASSWORD=""
```

**Aturan:** `CLOUDINARY_API_SECRET`, `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` tidak boleh diakses dari Client Component dan tidak boleh berprefix `NEXT_PUBLIC_`.

---

## 4. Peta Route

### Publik — `src/app/(public)/`

| Route | File | Data |
|---|---|---|
| `/` | `page.tsx` | Program terbaru, 3 sektor, media `APPROVED` pilihan, ringkasan desa (dari `src/content/site.ts`) |
| `/profil-kkn` | `profil-kkn/page.tsx` | Konten statis `src/content/profile.ts` |
| `/profil-desa` | `profil-desa/page.tsx` | Konten statis `src/content/profile.ts` |
| `/program-kerja` | `program-kerja/page.tsx` | Semua `Program` + filter sektor (client) |
| `/program-kerja/[slug]` | `program-kerja/[slug]/page.tsx` | Detail program + activities + outcomes `verified: true` + media `APPROVED` |
| `/kegiatan` | `kegiatan/page.tsx` | Semua `Activity` urut `date desc` |
| `/kegiatan/[slug]` | `kegiatan/[slug]/page.tsx` | Detail kegiatan: deskripsi lengkap, program terkait, media `APPROVED` |
| `/timeline` | `timeline/page.tsx` | `Activity` urut `date asc` (dikelompokkan per bulan) |
| `/hasil-dampak` | `hasil-dampak/page.tsx` | `Outcome` yang `verified: true` + `evidence` |
| `/dokumentasi` | `dokumentasi/page.tsx` | `MediaItem` `APPROVED` + Lightbox Dialog |
| `/tim` | `tim/page.tsx` | `Member` `published: true` |
| `/kontak` | `kontak/page.tsx` | Konten statis `src/content/contact.ts` (Empty State bila kosong) |

Setiap route publik: `loading.tsx` dengan Skeleton (PRD §8) + `page.tsx` Server Component.

### Admin — `src/app/(admin)/`

| Route | Fungsi |
|---|---|
| `/admin` | Dashboard statistik (count Program, Activity, Media, Member) |
| `/admin/programs` | Data table + create/edit/delete |
| `/admin/programs/new`, `/admin/programs/[id]/edit` | Form Program |
| `/admin/activities` (+`new`, `[id]/edit`) | Form Kegiatan |
| `/admin/media` (+`new`, `[id]/edit`) | Form Media + signed upload |
| `/admin/members` (+`new`, `[id]/edit`) | Form Tim |
| `/admin/users` (+`new`, `[id]/edit`) | CRUD Admin — **SUPER_ADMIN only** |

### Auth & API

| Route | File |
|---|---|
| `/login` | `src/app/login/page.tsx` |
| `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.ts` |
| `/api/upload` | `src/app/api/upload/route.ts` (POST, wajib session) |

---

## 5. Struktur File Target

```
prisma/
├── schema.prisma              # PERSIS PRD §4 (lihat Lampiran A)
├── seed.ts                    # upsert 1 SUPER_ADMIN dari env
└── migrations/0001_init/migration.sql
src/
├── middleware.ts              # proteksi /admin/* & /api/* (kecuali /api/auth)
├── auth.ts                    # NextAuth lengkap (Prisma + bcrypt)
├── auth.config.ts             # edge-safe: pages, session, callbacks
├── types/next-auth.d.ts
├── lib/
│   ├── prisma.ts              # singleton
│   ├── utils.ts               # cn() dari shadcn
│   ├── cloudinary.ts          # server-only config + signature
│   ├── constants.ts           # label enum, sektor, status badge, nav admin
│   └── validations/
│       ├── program.ts  activity.ts  media.ts  member.ts  user.ts  auth.ts
├── server/
│   ├── actions/
│   │   ├── auth.ts  program.ts  activity.ts  media.ts  member.ts  user.ts
│   ├── queries/
│   │   ├── public.ts          # SEMUA filter privasi di sini
│   │   └── admin.ts
│   └── revalidate.ts          # revalidateContent()
├── components/
│   ├── ui/                    # shadcn (hanya komponen yang diizinkan)
│   ├── motion/                # Reveal, HoverCard wrapper ("use client")
│   ├── admin/                 # sidebar, header, nav-user, data-table, form fields
│   ├── public/                # navbar, footer, program-card, media-lightbox, dll
│   └── shared/                # empty-state, page-header, section-heading
├── content/
│   ├── site.ts  profile.ts  contact.ts
└── app/
    ├── layout.tsx  globals.css  not-found.tsx
    ├── login/
    ├── (public)/ ...
    ├── (admin)/ ...
    └── api/ ...
```

---

## 6. Eksekusi per Fase

### Fase 1 — Setup & Database

- [x] Pindahkan scaffold ke root; `package.json` → `name: kkn-sukamenak-120`, script `typecheck`, `db:generate`, `db:migrate`, `db:deploy`, `db:seed`, `db:studio`.
- [x] Install: `next-auth@beta @prisma/client prisma framer-motion cloudinary zod react-hook-form @hookform/resolvers bcryptjs @tanstack/react-table sonner lucide-react clsx tailwind-merge class-variance-authority tailwindcss-animate tsx @types/bcryptjs`.
- [x] `components.json` + shadcn init; tambah komponen: `button input textarea select table dialog form badge card dropdown-menu sonner skeleton sidebar`.
- [x] `tailwind.config.ts`: font + token warna + `tailwindcss-animate`.
- [x] `globals.css`: variabel warna PRD §2.1 + mapping `--primary`/`--secondary`/`--accent`.
- [x] `layout.tsx`: `next/font/google` Plus Jakarta Sans + Playfair Display; hapus font Geist.
- [x] `prisma/schema.prisma` (Lampiran A, verbatim) + `prisma validate` + `prisma generate`.
- [x] `prisma/migrations/0001_init/migration.sql` via `migrate diff` (offline).
- [x] `src/lib/prisma.ts`, `.env.example`, `prisma/seed.ts`.
- [x] `next.config.mjs`: `images.remotePatterns` → `res.cloudinary.com`.

**Selesai bila:** `tsc --noEmit` bersih, `npm run build` lolos, `prisma validate` OK.

### Fase 2 — Auth & Layout Admin

- [x] `auth.config.ts` (JWT, pages, authorized callback: `/admin` → login, `/api` → 401 JSON).
- [x] `auth.ts`: Credentials (Zod → `prisma.user.findUnique` → `bcrypt.compare`), callbacks jwt/session (`id`, `role`).
- [x] `api/auth/[...nextauth]/route.ts`; `src/middleware.ts` matcher `/admin/:path*`, `/api/:path*`; bypass `/api/auth`.
- [x] `types/next-auth.d.ts`.
- [x] `/login` (RHF + Zod + Sonner, redirect `callbackUrl`).
- [x] `(admin)/layout.tsx`: `await auth()` → `redirect("/login")`.
- [x] Sidebar (indikator aktif), Header (nama, role, Logout), Dashboard statistik + Empty State.
- [x] `(public)/layout.tsx` placeholder (Navbar/Footer di Fase 4).
- [x] `<Toaster />` di root layout.

**Selesai bila:** `/admin` tanpa login → redirect; `/api/upload` tanpa login → 401; login benar → dashboard; logout → `/login`.

### Fase 3 — CRUD Admin

Per entitas: validasi Zod → Server Action (`auth()` baris pertama → guard role → mutasi → `revalidateContent` → `return {ok, message}`) → halaman list (Data Table search+pagination) → form create/edit → tombol delete (Dialog konfirmasi) → toast Sonner.

- [x] `server/actions/program.ts` (+ validations, revalidate `/`, `/program-kerja`, `/program-kerja/[slug]`, `/admin/programs`)
- [x] `activities`: revalidate `/kegiatan`, `/timeline`, `/`, `/admin/activities`, dan slug program terkait
- [x] `media`: revalidate `/dokumentasi`, `/`, `/admin/media`; field `permissionStatus`, `alt` wajib
- [x] `members`: revalidate `/tim`, `/`, `/admin/members`; field `published`
- [x] `users`: **SUPER_ADMIN only**; tolak delete akun sendiri; hash password baru
- [x] `/api/upload`: `auth()` → `cloudinary.utils.api_sign_request` → `{signature, timestamp, apiKey, cloudName, folder}`. Secret tidak pernah dikirim.
- [x] Upload widget: validasi tipe (image/video) & ukuran → POST `/api/upload` → POST langsung ke `https://api.cloudinary.com/v1_1/{cloud}/auto/upload` → simpan `secureUrl` + `cloudinaryId`.
- [x] Halaman media wajib menampilkan status `APPROVED`/`RESTRICTED` agar admin sadar dampak privasi.
- [x] `slug` auto-generate dari nama/judul, dicek unik (bukan field manual).

**Selesai bila:** CRUD keempat entitas + users berjalan, perubahan langsung tampil di publik, toast sukses/gagal, tidak ada secret di bundle client.

### Fase 4 — Halaman Publik

- [x] `(public)/layout.tsx`: Navbar (transparan → putih blur saat scroll, Framer Motion) + Footer + mobile menu.
- [x] `components/motion/reveal.tsx`: `whileInView` opacity 0→1, y 20→0, `viewport.once`, hormati `prefers-reduced-motion`.
- [x] Beranda: Hero, ringkasan desa, 3 sektor, program terbaru, galeri pilihan.
- [x] Program: filter sektor client-side + badge status (PLANNED abu, ONGOING copper, COMPLETED slate).
- [x] Detail kegiatan: deskripsi lengkap (seperti detail program) + program terkait + media `APPROVED`.
- [x] Dokumentasi: grid `APPROVED` + Lightbox shadcn Dialog (`alt` wajib, navigasi prev/next opsional via tombol).
- [x] Tim, Hasil & Dampak (verified only + evidence), Timeline, Profil, Kontak.
- [x] `loading.tsx` + Skeleton di semua route publik.
- [x] `empty-state.tsx` dipakai di semua list kosong.
- [x] Metadata (`generateMetadata`) per halaman + OG dasar.

**Selesai bila:** semua route PRD ada, responsif 360/768/1440, tidak ada data dummy, semua `<img>`/`next/image` punya `alt`.

---

## 7. Enforcement Keamanan (checklist wajib per PR)

| Aturan PRD | Titik enforcement |
|---|---|
| §6.2 FR-16 | `auth.config.ts` + `/login` |
| §7 Proteksi route | `src/middleware.ts` |
| §7 Otorisasi action | Baris pertama setiap file di `src/server/actions/*`: `const session = await auth(); if (!session) throw new Error("Unauthorized")` |
| §7 Privasi media | `src/server/queries/public.ts`: **setiap** query media menyertakan `where: { permissionStatus: "APPROVED" }` |
| §7 Verifikasi hasil | `public.ts`: outcome `where: { verified: true }` |
| §7 Cloudinary secret | Hanya `src/lib/cloudinary.ts` (`import "server-only"`), tidak pernah di response `/api/upload` |
| §6.2 FR-21 | `revalidateContent()` dipanggil setelah create/update/delete |
| §8 Primary button | `bg-brand-copper text-white` via `Button` variant |
| §8 Skeleton | `loading.tsx` tiap route publik |
| Anti-dummy | Tidak ada array konten hardcoded; hanya teks struktural (`content/*.ts`) |

---

## 8. Design System

**Token (globals.css):**

```css
--bg-primary: #FFFFFF;   --bg-secondary: #F8F9FA;
--text-main: #1C353D;    --text-muted: #64748B;
--brand-slate: #2B4C59;  --brand-copper: #C89D7E;
--brand-gold: #DDBEA9;
```

**Tailwind:** `sans` = Plus Jakarta Sans, `heading` = Playfair Display, `rounded-xl` default card.

**Animasi (Framer Motion):** hanya `Reveal` (fade + y 20) dan `hover: scale 1.02` + shadow pada card. Tanpa bounce/flash/rotate.

**Komponen shadcn diizinkan:** Button, Input, Textarea, Select, Table, Dialog, Form, Badge, Card, DropdownMenu, Sonner, Sidebar, Skeleton (dependensi internal Sidebar: Sheet, Tooltip, Separator, Label).

---

## 9. Definition of Done (PRD §9)

- [x] `npx tsc --noEmit` → 0 error
- [x] `npm run lint` → 0 error
- [x] `npm run build` → sukses
- [x] Responsif 360px / 768px / 1440px
- [x] CRUD admin berfungsi penuh (create, read, update, delete)
- [x] Perubahan admin langsung terlihat di publik (`revalidatePath`)
- [x] Halaman publik tanpa data dummy → Empty State
- [x] Semua gambar punya `alt`
- [x] Tidak ada secret di client bundle (cek `npm run build` output & grep `NEXT_PUBLIC_`)

---

## 10. Data yang Harus Disiapkan User (bukan dummy)

| Kebutuhan | Dipakai di | Jika belum ada |
|---|---|---|
| `DATABASE_URL`, `DIRECT_URL` Supabase | Fase 1 migrasi | Migrasi ditunda, app tetap build |
| `AUTH_SECRET` | Fase 2 | Generate lokal |
| Cloudinary cloud name / key / secret | Fase 3 | Upload dinonaktifkan dengan pesan konfigurasi |
| Email + password admin awal | Seed | Seed dilewati bila kosong |
| Teks Profil KKN & Profil Desa | `/profil-kkn`, `/profil-desa`, Hero | Empty State "Konten belum tersedia" |
| Info kontak (email/IG/alamat) | `/kontak` | Empty State |

---

## 11. Di Luar Scope (dilarang dikerjakan)

- Fitur di luar PRD: komentar publik, newsletter, statistik analytics, multi-bahasa, PWA.
- Tabel/model baru selain 7 model PRD.
- Halaman baru selain sitemap §5 PRD.
- Library animasi selain Framer Motion.
- CSS inline / styled-components.
- Menghapus aset Cloudinary saat delete media (tidak diatur PRD).
- Dummy/lorem ipsum di halaman publik.

---

## 12. Lampiran A — `prisma/schema.prisma` (verbatim PRD §4)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// --- AUTH & USERS ---
model User {
  id           String    @id @default(cuid())
  name         String?
  email        String    @unique
  passwordHash String
  role         Role      @default(ADMIN)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

enum Role {
  SUPER_ADMIN
  ADMIN
}

// --- KONTEN PUBLIK ---
model Program {
  id             String        @id @default(cuid())
  slug           String        @unique
  name           String
  sector         Sector
  description    String        @db.Text
  objectives     String[]
  targetAudience String[]
  status         ProgramStatus @default(PLANNED)
  plannedDate    DateTime?
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  activities     Activity[]
  outcomes       Outcome[]
  media          MediaItem[]
}

enum Sector {
  PENDIDIKAN_KESENIAN_OLAHRAGA
  KESEHATAN
  EKONOMI_UMKM
}

enum ProgramStatus {
  PLANNED
  ONGOING
  COMPLETED
}

model Activity {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  date        DateTime
  category    String
  description String   @db.Text
  location    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  programs    Program[]
  media       MediaItem[]
}

model Outcome {
  id          String   @id @default(cuid())
  title       String
  description String   @db.Text
  verified    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  programs    Program[]
  evidence    Evidence[]
}

model Evidence {
  id        String @id @default(cuid())
  label     String
  type      String // "image" | "document" | "link"
  url       String
  outcomeId String
  outcome   Outcome @relation(fields: [outcomeId], references: [id], onDelete: Cascade)
}

model MediaItem {
  id               String           @id @default(cuid())
  title            String
  type             String           // "image" | "video"
  secureUrl        String
  cloudinaryId     String?
  alt              String
  caption          String?
  permissionStatus PermissionStatus @default(RESTRICTED)
  createdAt        DateTime         @default(now())

  programs         Program[]
  activities       Activity[]
}

enum PermissionStatus {
  APPROVED
  RESTRICTED
}

model Member {
  id             String   @id @default(cuid())
  name           String
  role           String
  photoUrl       String?
  published      Boolean  @default(false)
  createdAt      DateTime @default(now())
}
```

> Catatan: relasi many-to-many di schema ini **implicit** dan valid karena kedua sisi mendefinisikan list. Tidak perlu tabel join manual.

---

## 13. Alur Kerja Eksekusi

1. Kerjakan **satu fase penuh**, berhenti, laporkan hasil + file yang dibuat.
2. Jalankan verifikasi fase (`tsc`, `build`, smoke test) sebelum lanjut.
3. Jangan lanjut ke fase berikutnya tanpa instruksi user.
4. Jika menemukan kebutuhan di luar PRD: **berhenti dan tanya**, jangan improvisasi.
