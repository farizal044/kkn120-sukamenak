Product Requirements Document (PRD)
Website Profil dan Portofolio KKN Sukamenak 120 – Universitas Siliwangi
Informasi	Detail
Nama produk	Website Profil dan Portofolio KKN Sukamenak 120 (Fullstack Web App)
Jenis produk	Website profil, informasi, dokumentasi, portofolio digital, dan Dashboard Admin (CRUD).
Versi dokumen	2.0 (Admin & Next.js Integration)
Status	Final untuk implementasi AI Agent
Platform	Web responsif (desktop, tablet, smartphone)
Bahasa utama	Bahasa Indonesia
Frontend	Next.js 14+ (App Router), React, TypeScript, Tailwind CSS
UI Components	shadcn/ui, Framer Motion (untuk animasi)
Backend/API	Next.js Server Actions, Next.js Route Handlers
Database & Auth	Supabase (PostgreSQL), Prisma ORM, Auth.js (NextAuth v5)
Media	Cloudinary (Signed Uploads)
Hosting & DNS	Vercel & Cloudflare DNS
1. Ringkasan Produk
Website ini adalah platform fullstack yang berfungsi sebagai pusat informasi publik KKN Sukamenak 120 dan Dashboard Admin internal untuk mengelola konten. Pengunjung publik dapat melihat profil, program, kegiatan, hasil, dan galeri. Pengurus (Admin) dapat melakukan Create, Read, Update, Delete (CRUD) data melalui dashboard terproteksi.

1.1 Prinsip Kekakuan (Anti-Halusinasi)
DILARANG membuat fitur, halaman, atau skema database yang tidak tertulis di PRD ini.

DILARANG menggunakan dummy data (lorem ipsum) pada halaman publik. Jika database kosong, tampilkan Empty State yang rapi.

WAJIB mengikuti struktur direktori dan nama variabel yang telah ditetapkan.

DILARANG menggunakan CSS inline. Gunakan Tailwind CSS dan variabel CSS untuk warna.

2. Identitas Visual, Desain, dan Animasi
2.1 Panduan Color Palette (Berdasarkan Logo)
Desain wajib menggunakan latar belakang dominan putih/terang (Clean Look), dengan warna logo sebagai aksen (Elegan).

Token CSS	Hex	Deskripsi & Peran
--bg-primary	#FFFFFF	Latar belakang utama halaman (Putih bersih).
--bg-secondary	#F8F9FA	Latar belakang section alternatif / card.
--text-main	#1C353D	Warna teks utama (Dark Slate dari logo).
--text-muted	#64748B	Warna teks sekunder.
--brand-slate	#2B4C59	Aksen utama (panel, tombol sekunder, border).
--brand-copper	#C89D7E	Aksen interaktif (tombol CTA, hover state, ikon).
--brand-gold	#DDBEA9	Aksen dekoratif halus (badge, highlight).
2.2 Gaya Desain (Elegan & Modern)
Font: Gunakan Plus Jakarta Sans atau Inter untuk body, dan Playfair Display atau DM Serif Display untuk Heading.

Layout: Banyak whitespace (ruang kosong), grid yang rapi, dan tidak ada elemen yang saling menumpuk.

Sudut: Gunakan border-radius yang konsisten (misal: rounded-xl atau 12px).

2.3 Panduan Animasi (Framer Motion)
Library: Gunakan framer-motion.

Scroll Reveal: Elemen muncul dengan animasi opacity: 0 ke opacity: 1 dan y: 20 ke y: 0 saat di-scroll.

Hover State: Card program/kegiatan sedikit terangkat (scale: 1.02) dengan bayangan halus saat di-hover.

Navbar: Efek transisi halus pada background saat di-scroll (dari transparan menjadi putih dengan blur).

Rules: JANGAN gunakan animasi yang berlebihan (bouncing, flashing, atau rotasi 360 derajat). Animasi harus berkesan premium dan tidak mengganggu aksesibilitas.

3. Arsitektur Sistem & Stack
Lapisan	Teknologi
Framework	Next.js (App Router)
Bahasa	TypeScript
UI Publik	Tailwind CSS, Framer Motion
UI Admin	shadcn/ui, React Hook Form, Zod
Database	Supabase PostgreSQL
ORM	Prisma
Autentikasi	Auth.js (NextAuth v5) - Credentials Provider
Media Storage	Cloudinary (API Upload via Next.js Route Handler)
4. Struktur Database (Prisma Schema)
AI Agent WAJIB membuat file prisma/schema.prisma persis seperti ini:

prisma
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
  outcomes    Outcome[]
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
  activities  Activity[]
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
5. Sitemap & Routing (Next.js App Router)
text
src/app/
├── (public)/                 # Layout Publik (Navbar & Footer)
│   ├── page.tsx              # Beranda
│   ├── profil-kkn/page.tsx
│   ├── profil-desa/page.tsx
│   ├── program-kerja/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── kegiatan/page.tsx
│   ├── timeline/page.tsx
│   ├── hasil-dampak/page.tsx
│   ├── dokumentasi/page.tsx
│   ├── tim/page.tsx
│   └── kontak/page.tsx
├── (admin)/                  # Layout Admin (Sidebar, Auth Guard)
│   ├── layout.tsx            # Cek session, redirect ke login jika kosong
│   ├── admin/
│   │   ├── page.tsx          # Dashboard Statistik
│   │   ├── programs/         # CRUD Program
│   │   ├── timeline/         # Pengelolaan Timeline dari data Program
│   │   ├── activities/       # CRUD Kegiatan
│   │   ├── outcomes/         # CRUD Hasil & Dampak
│   │   ├── media/            # CRUD Galeri
│   │   └── users/            # CRUD Admin (Super Admin only)
├── login/page.tsx            # Halaman Login Admin
└── api/
    ├── auth/[...nextauth]/route.ts
    └── upload/route.ts       # Endpoint Signed Upload Cloudinary
6. Kebutuhan Fungsional (FR)
6.1 Halaman Publik (FR-01 s/d FR-15)
FR-01 (Beranda): Hero section dengan animasi Framer Motion. Menampilkan ringkasan desa, 3 sektor, program terbaru, dan galeri pilihan.

FR-02 (Program Kerja): Filter sektor (Pendidikan, Kesehatan, Ekonomi). Menggunakan Client Component untuk filter, data di-fetch dari Server Component.

FR-03 (Status Program): Menampilkan badge:

PLANNED -> "Direncanakan" (Abu-abu)

ONGOING -> "Sedang Berjalan" (Copper)

COMPLETED -> "Selesai" (Slate)

FR-04 (Dokumentasi): Hanya menampilkan MediaItem dengan permissionStatus: APPROVED. Gambar dapat diklik dan membuka Lightbox (menggunakan shadcn/ui Dialog).

FR-05 (Tim): Hanya menampilkan Member dengan published: true.

6.2 Dashboard Admin (FR-16 s/d FR-25)
FR-16 (Autentikasi): Halaman /login dengan form email & password. Menggunakan NextAuth.

FR-17 (Layout Admin): Menggunakan sidebar shadcn/ui. Ada indikator halaman aktif.

FR-18 (Data Table Admin): Setiap halaman CRUD (Program, Timeline, Kegiatan, Hasil & Dampak, Media, Tim) wajib menggunakan shadcn/ui Data Table (dengan fitur search dan pagination). Timeline mengelola data Program yang sama, bukan menyimpan tanggal dan status terpisah.

FR-19 (Form CRUD):

Menggunakan react-hook-form + zod.

Submit data memanggil Next.js Server Actions.

Tampilkan Toast Notification (sukses/gagal) menggunakan shadcn/ui Sonner.

FR-20 (Upload Media): Form input file. Saat file dipilih, panggil API /api/upload untuk mendapatkan signature Cloudinary, lalu upload langsung dari browser ke Cloudinary. Simpan URL ke database.

FR-21 (Invalidasi Cache): Setelah Server Action berhasil (Create/Update/Delete), WAJIB memanggil revalidatePath() untuk halaman publik terkait. Perubahan Program juga menginvalidasi halaman Timeline.

FR-22 (Hasil & Dampak): Admin dapat melakukan CRUD hasil, status verifikasi, dan bukti pendukung. Setiap hasil harus dikaitkan dengan minimal satu Program Kerja dan/atau Kegiatan; hasil terverifikasi tampil pada halaman Hasil & Dampak serta halaman publik terkait.

7. Keamanan & Aturan Bisnis
Proteksi Route: File middleware.ts wajib memproteksi semua rute /admin/* dan /api/* (kecuali /api/auth).

Otorisasi Server Action: Setiap Server Action wajib memanggil auth() di baris pertama. Jika tidak ada session, throw new Error("Unauthorized").

Privasi Media: Data dengan permissionStatus: RESTRICTED DILARANG dirender di halaman publik manapun. Query Prisma di halaman publik wajib menyertakan where: { permissionStatus: 'APPROVED' }.

Verifikasi Hasil: Halaman publik /hasil-dampak hanya boleh me-query data dengan where: { verified: true }.

Cloudinary Secret: CLOUDINARY_API_SECRET hanya boleh ada di .env dan tidak boleh di-expose ke client (NEXT_PUBLIC_).

8. Panduan Implementasi UI/UX (shadcn/ui)
Instalasi shadcn/ui: Wajib menggunakan inisialisasi standar npx shadcn-ui@latest init.

Komponen yang diizinkan:

Button, Input, Textarea, Select, Table, Dialog, Form, Badge, Card, DropdownMenu, Sonner (Toast), Sidebar, Skeleton.

Kustomisasi Warna:

Ubah konfigurasi tailwind.config.ts dan globals.css untuk menyesuaikan variabel CSS --primary, --secondary, dan --accent dengan Color Palette di Bagian 2.1.

Tombol Utama (Primary Button): Background --brand-copper, teks putih.

Skeleton Loading: Halaman publik wajib menggunakan loading.tsx dengan komponen Skeleton untuk mencegah layout shift saat data sedang di-fetch.

9. Kriteria Penerimaan (Definition of Done)
Sebuah fitur dianggap selesai jika:

□ Kode lolos TypeScript check (tsc --noEmit) tanpa error.
□ Tampilan responsif di resolusi 360px, 768px, dan 1440px.
□ Animasi berjalan mulus tanpa mengganggu performa.
□ Halaman admin dapat melakukan Create, Read, Update, Delete dengan sukses.
□ Perubahan data di admin langsung terlihat di halaman publik (berkat revalidatePath).
□ Tidak ada data dummy di halaman publik (menggunakan data asli dari database atau Empty State).
□ Semua gambar yang dirender di publik memiliki atribut alt.
□ Tidak ada secret key (Cloudinary/DB) yang bocor ke client bundle.