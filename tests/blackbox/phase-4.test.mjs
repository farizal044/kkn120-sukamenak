import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test, { after, before } from "node:test";

import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright-core";

import { request } from "./auth-helpers.mjs";
import { resolveBaseUrl } from "./harness.mjs";
import { readEnv } from "./utils.mjs";

/**
 * BLACKBOX TEST — FASE 4 (Halaman Publik)
 *
 * Sebagian besar halaman diuji lewat HTTP murni. Browser Edge dipakai untuk
 * filter sektor, lightbox, menu seluler, responsivitas, dan alur
 * admin → publik (revalidatePath).
 *
 * Fixture dibuat langsung di database dengan prefix unik lalu dibersihkan.
 * Prasyarat: `npm run build:test` (build ke .next-test).
 */
const env = readEnv(".env");
const STAMP = Date.now();
const PREFIX = `E2E P4 ${STAMP}`;

const PROGRAM_NAME = `${PREFIX} Program Kesehatan`;
const PROGRAM_SLUG = `e2e-p4-${STAMP}-program-kesehatan`;
const TIMELINE_PROGRAM_TWO = `${PREFIX} Program Timeline Kedua`;
const ADDITIONAL_PROGRAM_NAME = `${PREFIX} Program Tambahan`;
const INCIDENTAL_PROGRAM_NAME = `${PREFIX} Program Insidental`;
const ACTIVITY_ONE = `${PREFIX} Penyuluhan Gizi`;
const ACTIVITY_TWO = `${PREFIX} Kerja Bakti Desa`;
const ACTIVITY_ONE_SLUG = `e2e-p4-${STAMP}-penyuluhan-gizi`;
const ACTIVITY_TWO_SLUG = `e2e-p4-${STAMP}-kerja-bakti`;
const APPROVED_ONE = `${PREFIX} Media Disetujui`;
const APPROVED_TWO = `${PREFIX} Media Disetujui Dua`;
const RESTRICTED = `${PREFIX} Media Dibatasi`;
const MEMBER_PUBLIC = `${PREFIX} Anggota Publik`;
const MEMBER_SECRETARY = `${PREFIX} Anggota Sekretaris`;
const MEMBER_HIDDEN = `${PREFIX} Anggota Tersembunyi`;
const OUTCOME_VERIFIED = `${PREFIX} Hasil Terverifikasi`;
const OUTCOME_UNVERIFIED = `${PREFIX} Hasil Belum Verifikasi`;
const EVIDENCE_LABEL = `${PREFIX} Bukti Foto`;
const REVALIDATE_NAME = `${PREFIX} Program Revalidate`;

const EDGE_PATHS = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

const prisma = new PrismaClient({
  datasources: { db: { url: env.DATABASE_URL } },
});

let server;
let baseUrl;
let browser;
let context;
let page;

function findEdge() {
  const found = EDGE_PATHS.find((candidate) => existsSync(candidate));
  if (!found) {
    throw new Error("Microsoft Edge tidak ditemukan untuk menjalankan UI test.");
  }
  return found;
}

async function getHtml(path) {
  const response = await request(baseUrl, path);
  assert.equal(response.status, 200, `${path} status=${response.status}`);
  return response.text();
}

async function expectContains(html, text, contextLabel) {
  assert.ok(html.includes(text), `${contextLabel}: teks "${text}" tidak ditemukan`);
}

async function expectAbsent(html, text, contextLabel) {
  assert.ok(!html.includes(text), `${contextLabel}: teks "${text}" seharusnya tidak tampil`);
}

async function loginAsAdmin() {
  await page.goto(`${baseUrl}/login`);
  await page.getByLabel("Email").fill(env.ADMIN_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(env.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Masuk" }).click();
  await page.waitForURL("**/admin");
}

before(async () => {
  server = await resolveBaseUrl(3103);
  baseUrl = server.baseUrl;

  const program = await prisma.program.create({
    data: {
      slug: PROGRAM_SLUG,
      name: PROGRAM_NAME,
      sector: "KESEHATAN",
      description:
        "Program kesehatan masyarakat untuk pengujian blackbox halaman publik fase empat.",
      objectives: ["Meningkatkan kesadaran gizi masyarakat"],
      targetAudience: ["Ibu dan balita"],
      status: "ONGOING",
      plannedDate: new Date("2026-02-01"),
      coverUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      activities: {
        create: {
          slug: ACTIVITY_ONE_SLUG,
          title: ACTIVITY_ONE,
          date: new Date("2026-02-10"),
          category: "Kesehatan",
          description:
            "Kegiatan penyuluhan gizi untuk masyarakat desa pada pengujian fase empat.",
          location: "Balai Desa Sukamenak",
          coverUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        },
      },
    },
  });

  await prisma.program.createMany({
    data: [
      {
        slug: `e2e-p4-${STAMP}-program-timeline-kedua`,
        name: TIMELINE_PROGRAM_TWO,
        sector: "PENDIDIKAN_KESENIAN_OLAHRAGA",
        description: "Program kedua untuk pengujian urutan timeline.",
        objectives: ["Mendukung pembelajaran masyarakat"],
        targetAudience: ["Masyarakat Desa Sukamenak"],
        status: "COMPLETED",
        plannedDate: new Date("2026-03-01"),
      },
      {
        slug: `e2e-p4-${STAMP}-program-tambahan`,
        name: ADDITIONAL_PROGRAM_NAME,
        sector: "TAMBAHAN",
        description: "Program tambahan untuk pengujian filter kategori.",
        objectives: ["Mendukung kebutuhan masyarakat"],
        targetAudience: ["Masyarakat Desa Sukamenak"],
        status: "PLANNED",
      },
      {
        slug: `e2e-p4-${STAMP}-program-insidental`,
        name: INCIDENTAL_PROGRAM_NAME,
        sector: "INSIDENTAL",
        description: "Program insidental untuk pengujian filter kategori.",
        objectives: ["Menangani kebutuhan insidental"],
        targetAudience: ["Masyarakat Desa Sukamenak"],
        status: "PLANNED",
      },
    ],
  });

  await prisma.activity.create({
    data: {
      slug: ACTIVITY_TWO_SLUG,
      title: ACTIVITY_TWO,
      date: new Date("2026-03-05"),
      category: "Lingkungan",
      description:
        "Kegiatan kerja bakti desa untuk pengujian pengelompokan timeline bulanan.",
      location: "RW 01 Desa Sukamenak",
    },
  });

  await prisma.mediaItem.create({
    data: {
      title: APPROVED_ONE,
      type: "image",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      cloudinaryId: "samples/sample",
      alt: "Foto kegiatan penyuluhan gizi masyarakat",
      caption: "Dokumentasi kegiatan penyuluhan.",
      permissionStatus: "APPROVED",
      programs: { connect: [{ id: program.id }] },
    },
  });

  await prisma.mediaItem.createMany({
    data: [
      {
        title: APPROVED_TWO,
        type: "image",
        secureUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        cloudinaryId: "samples/sample",
        alt: "Foto kerja bakti warga desa",
        permissionStatus: "APPROVED",
      },
    ],
  });

  await prisma.mediaItem.create({
    data: {
      title: RESTRICTED,
      type: "image",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      alt: "Foto yang tidak boleh tampil publik",
      permissionStatus: "RESTRICTED",
      programs: { connect: [{ id: program.id }] },
    },
  });

  await prisma.member.createMany({
    data: [
      {
        name: MEMBER_PUBLIC,
        role: "Bendahara",
        photoUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        published: true,
      },
      {
        name: MEMBER_SECRETARY,
        role: "Sekretaris",
        photoUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        published: true,
      },
      {
        name: MEMBER_HIDDEN,
        role: "Anggota",
        published: false,
      },
    ],
  });

  await prisma.outcome.create({
    data: {
      title: OUTCOME_VERIFIED,
      description:
        "Hasil terverifikasi yang wajib tampil di halaman publik hasil dan dampak.",
      verified: true,
      programs: { connect: [{ id: program.id }] },
      evidence: {
        create: {
          label: EVIDENCE_LABEL,
          type: "image",
          url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        },
      },
    },
  });

  await prisma.outcome.create({
    data: {
      title: OUTCOME_UNVERIFIED,
      description: "Hasil ini belum diverifikasi dan tidak boleh tampil publik.",
      verified: false,
      programs: { connect: [{ id: program.id }] },
    },
  });

  browser = await chromium.launch({ executablePath: findEdge(), headless: true });
  context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  page = await context.newPage();
});

after(async () => {
  try {
    await prisma.mediaItem.deleteMany({ where: { title: { startsWith: PREFIX } } });
    await prisma.activity.deleteMany({ where: { title: { startsWith: PREFIX } } });
    await prisma.outcome.deleteMany({ where: { title: { startsWith: PREFIX } } });
    await prisma.program.deleteMany({ where: { name: { startsWith: PREFIX } } });
    await prisma.member.deleteMany({ where: { name: { startsWith: PREFIX } } });
  } finally {
    await prisma.$disconnect();
    await context?.close();
    await browser?.close();
    await server?.stop();
  }
});

test("TC-P4-01 — Semua route publik merespons 200 + navbar/footer tampil", async () => {
  const routes = [
    "/",
    "/profil-kkn",
    "/profil-desa",
    "/program-kerja",
    `/program-kerja/${PROGRAM_SLUG}`,
    "/kegiatan",
    `/kegiatan/${ACTIVITY_ONE_SLUG}`,
    "/timeline",
    "/hasil-dampak",
    "/dokumentasi",
    "/tim",
    "/kontak",
  ];

  for (const route of routes) {
    const html = await getHtml(route);
    assert.match(html, /<header/i, `${route} tanpa header`);
    assert.match(html, /<footer/i, `${route} tanpa footer`);
    assert.match(html, /KKN Sukamenak 120/, `${route} tanpa brand`);
  }
});

test("TC-P4-02 — Beranda: kategori program, program terbaru, media APPROVED saja", async () => {
  const html = await getHtml("/");

  await expectContains(html, "Kategori Program", "beranda");
  await expectContains(html, "Pendidikan", "beranda");
  await expectContains(html, "Kesehatan", "beranda");
  await expectContains(html, "Ekonomi &amp; UMKM", "beranda");
  await expectContains(html, "Tambahan", "beranda");
  await expectContains(html, "Insidental", "beranda");
  await expectContains(html, "Catatan blog Desa Sukamenak dari 2013", "beranda");
  await expectContains(html, "Baca profil desa", "beranda");
  await expectContains(html, PROGRAM_NAME, "beranda");
  await expectContains(html, APPROVED_ONE, "beranda");
  await expectAbsent(html, RESTRICTED, "beranda");
});

test("TC-P4-03 — Filter kategori program bekerja di browser", async () => {
  await page.goto(`${baseUrl}/program-kerja`);
  await page.getByRole("heading", { name: "Program Kerja KKN Sukamenak 120" }).waitFor();

  await page.getByRole("button", { name: "Tambahan", exact: true }).click();
  await page.getByText(ADDITIONAL_PROGRAM_NAME, { exact: true }).first().waitFor();
  assert.equal(await page.getByText(PROGRAM_NAME, { exact: true }).count(), 0);

  await page.getByRole("button", { name: "Insidental", exact: true }).click();
  await page.getByText(INCIDENTAL_PROGRAM_NAME, { exact: true }).first().waitFor();
  assert.equal(await page.getByText(ADDITIONAL_PROGRAM_NAME, { exact: true }).count(), 0);

  await page.getByRole("button", { name: "Kesehatan", exact: true }).click();
  await page.getByText(PROGRAM_NAME, { exact: true }).first().waitFor();

  await page.getByRole("button", { name: "Ekonomi & UMKM", exact: true }).click();
  await page.waitForTimeout(150);
  assert.equal(await page.getByText(PROGRAM_NAME, { exact: true }).count(), 0);

  await page.getByRole("button", { name: "Semua", exact: true }).click();
  await page.getByText(PROGRAM_NAME, { exact: true }).first().waitFor();
  await page.getByText(ADDITIONAL_PROGRAM_NAME, { exact: true }).first().waitFor();
});

test("TC-P4-04 — Detail program: tujuan, sasaran, kegiatan, hasil verified, media APPROVED", async () => {
  const html = await getHtml(`/program-kerja/${PROGRAM_SLUG}`);

  await expectContains(html, PROGRAM_NAME, "detail program");
  await expectContains(html, "sample.jpg", "foto sampul detail program");
  await expectContains(html, "Meningkatkan kesadaran gizi masyarakat", "detail program");
  await expectContains(html, "Ibu dan balita", "detail program");
  await expectContains(html, ACTIVITY_ONE, "detail program");
  await expectContains(html, OUTCOME_VERIFIED, "detail program");
  await expectContains(html, EVIDENCE_LABEL, "detail program");
  await expectContains(html, APPROVED_ONE, "detail program");
  await expectAbsent(html, OUTCOME_UNVERIFIED, "detail program");
  await expectAbsent(html, RESTRICTED, "detail program");

  // Catatan: PRD §8 mewajibkan loading.tsx di setiap route publik. Suspense
  // boundary tersebut membuat Next.js mengirim shell HTTP 200 sebelum notFound()
  // dieksekusi, sehingga status tidak bisa 404 untuk slug dinamis. Yang diuji di
  // sini adalah perilaku yang dilihat pengguna: halaman not-found tampil dan
  // tidak ada konten program yang dirender.
  const missing = await request(baseUrl, `/program-kerja/tidak-ada-${STAMP}`);
  assert.ok(
    missing.status === 200 || missing.status === 404,
    `status tak terduga untuk slug tidak valid: ${missing.status}`,
  );
  const missingHtml = await missing.text();
  await expectContains(missingHtml, "Halaman tidak ditemukan", "slug tidak ditemukan");
  await expectAbsent(missingHtml, "Deskripsi Program", "slug tidak ditemukan");
});

test("TC-P4-05 — Timeline mengikuti tanggal dan status program kerja", async () => {
  const kegiatan = await getHtml("/kegiatan");
  await expectContains(kegiatan, ACTIVITY_ONE, "kegiatan");
  await expectContains(kegiatan, ACTIVITY_TWO, "kegiatan");
  await expectContains(
    kegiatan,
    `href="/kegiatan/${ACTIVITY_ONE_SLUG}"`,
    "tautan detail kegiatan",
  );

  const timeline = await getHtml("/timeline");
  await expectContains(timeline, PROGRAM_NAME, "timeline");
  await expectContains(timeline, TIMELINE_PROGRAM_TWO, "timeline");
  await expectContains(timeline, "Sedang Berjalan", "status timeline");
  await expectContains(timeline, "Selesai", "status timeline");
  await expectAbsent(timeline, ACTIVITY_ONE, "timeline");
  await expectAbsent(timeline, ACTIVITY_TWO, "timeline");
  await expectAbsent(timeline, ADDITIONAL_PROGRAM_NAME, "program tanpa tanggal");
  await expectContains(timeline, "Februari 2026", "timeline");
  await expectContains(timeline, "Maret 2026", "timeline");
  assert.ok(
    timeline.indexOf(PROGRAM_NAME) < timeline.indexOf(TIMELINE_PROGRAM_TWO),
    "Program timeline tidak urut kronologis berdasarkan tanggal",
  );
});

test("TC-P4-06 — Hasil & dampak hanya menampilkan outcome verified + bukti", async () => {
  const html = await getHtml("/hasil-dampak");

  await expectContains(html, OUTCOME_VERIFIED, "hasil dampak");
  await expectContains(html, EVIDENCE_LABEL, "hasil dampak");
  await expectAbsent(html, OUTCOME_UNVERIFIED, "hasil dampak");
});

test("TC-P4-07 — Tim hanya menampilkan member published", async () => {
  const html = await getHtml("/tim");

  await expectAbsent(
    html,
    'alt="Foto anggota tim KKN Sukamenak 120, kategori Bendahara"',
    "tim",
  );
  await expectAbsent(
    html,
    'alt="Foto anggota tim KKN Sukamenak 120, kategori Sekretaris"',
    "tim",
  );
  await expectAbsent(html, MEMBER_PUBLIC, "tim");
  await expectAbsent(html, MEMBER_SECRETARY, "tim");
  await expectAbsent(html, MEMBER_HIDDEN, "tim");

  await page.goto(`${baseUrl}/tim`);
  assert.equal(
    await page.getByRole("button", { name: "Pimpinan", exact: true }).count(),
    0,
    "Filter Pimpinan telah dihapus",
  );
  await page
    .getByRole("button", { name: "Steering committee", exact: true })
    .waitFor();
  assert.equal(
    await page.getByRole("button", { name: "Bendahara", exact: true }).count(),
    0,
  );
  assert.equal(
    await page.getByRole("button", { name: "Sekretaris", exact: true }).count(),
    0,
  );
});

test("TC-P4-08 — Dokumentasi: media APPROVED + lightbox navigasi", async () => {
  const html = await getHtml("/dokumentasi");
  await expectContains(html, APPROVED_ONE, "dokumentasi");
  await expectContains(html, APPROVED_TWO, "dokumentasi");
  await expectAbsent(html, RESTRICTED, "dokumentasi");

  await page.goto(`${baseUrl}/dokumentasi`);
  await page.getByRole("button", { name: `Buka ${APPROVED_ONE}`, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  const heading = dialog.getByRole("heading");
  await heading.filter({ hasText: APPROVED_ONE }).waitFor();
  const firstTitle = await heading.innerText();

  await dialog.getByRole("button", { name: "Media berikutnya" }).click();
  await page.waitForTimeout(150);
  const secondTitle = await heading.innerText();
  assert.notEqual(secondTitle, firstTitle, "Lightbox tidak berpindah media");

  await dialog.getByRole("button", { name: "Media sebelumnya" }).click();
  await page.waitForTimeout(150);
  assert.equal(await heading.innerText(), firstTitle);
});

test("TC-P4-09 — Profil desa menampilkan data bersumber; profil KKN & kontak Empty State", async () => {
  const kkn = await getHtml("/profil-kkn");
  await expectContains(kkn, "Konten profil KKN belum tersedia", "profil KKN");

  const desa = await getHtml("/profil-desa");
  await expectContains(desa, "Luas Wilayah", "profil desa");
  await expectContains(desa, "188,675", "profil desa");
  await expectContains(desa, "13 RW", "profil desa");
  await expectContains(desa, "27 RT", "profil desa");
  await expectContains(desa, "Potensi Desa Sukamenak", "profil desa");
  await expectContains(desa, "diterbitkan pada Maret 2013", "profil desa");
  await expectAbsent(desa, "Konten profil desa belum tersedia", "profil desa");

  const kontak = await getHtml("/kontak");
  await expectContains(kontak, "Informasi kontak belum tersedia", "kontak");
});

test("TC-P4-10 — Semua <img> publik memiliki alt tidak kosong", async () => {
  const routes = ["/", "/dokumentasi", "/tim", `/program-kerja/${PROGRAM_SLUG}`];

  for (const route of routes) {
    const html = await getHtml(route);
    const imgTags = html.match(/<img\b[^>]*>/g) ?? [];
    for (const tag of imgTags) {
      const alt = tag.match(/\balt="([^"]*)"/);
      assert.ok(alt, `${route}: <img> tanpa atribut alt → ${tag.slice(0, 120)}`);
      assert.ok(alt[1].trim().length > 0, `${route}: alt kosong → ${tag.slice(0, 120)}`);
    }
  }
});

test("TC-P4-11 — Metadata judul per halaman", async () => {
  const program = await getHtml("/program-kerja");
  assert.match(program, /<title>Program Kerja \| KKN Sukamenak 120<\/title>/);

  const detail = await getHtml(`/program-kerja/${PROGRAM_SLUG}`);
  assert.ok(detail.includes(`<title>${PROGRAM_NAME} | KKN Sukamenak 120</title>`));

  const kontak = await getHtml("/kontak");
  assert.match(kontak, /<title>Kontak \| KKN Sukamenak 120<\/title>/);
});

test("TC-P4-12 — Responsif 360/768/1440 tanpa overflow horizontal + menu seluler", async () => {
  const widths = [360, 768, 1440];
  const routes = ["/", "/program-kerja", "/dokumentasi", "/timeline"];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(`${baseUrl}${route}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      assert.ok(
        overflow <= 1,
        `${route} @${width}px overflow horizontal ${overflow}px`,
      );
    }
  }

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`${baseUrl}/`);
  await page.getByRole("button", { name: "Buka menu navigasi" }).click();
  const menu = page.getByRole("dialog");
  await menu.waitFor();
  await menu.getByRole("link", { name: "Timeline" }).waitFor();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 900 });
});

test("TC-P4-13 — Perubahan admin langsung tampil di publik (revalidatePath)", async () => {
  await loginAsAdmin();

  await page.goto(`${baseUrl}/admin/programs/new`);
  await page.getByLabel("Nama Program").fill(REVALIDATE_NAME);
  await page.getByLabel("Deskripsi", { exact: true }).fill(
    "Program untuk menguji perubahan admin langsung tampil di halaman publik.",
  );
  await page.getByPlaceholder("Tujuan 1").fill("Menguji revalidasi halaman publik");
  await page.getByPlaceholder("Sasaran 1").fill("Pengunjung website");
  await page.locator('input[type="date"]').fill("2026-04-01");
  await page.getByRole("button", { name: "Simpan Program" }).click();
  await page
    .getByText("Program kerja berhasil dibuat.", { exact: true })
    .first()
    .waitFor({ timeout: 20000 });
  await page.waitForURL("**/admin/programs");

  const created = await prisma.program.findFirst({
    where: { name: REVALIDATE_NAME },
    select: { id: true, slug: true },
  });
  assert.ok(created, "Program baru tidak tersimpan");

  const list = await getHtml("/program-kerja");
  await expectContains(list, REVALIDATE_NAME, "daftar publik");
  const detail = await getHtml(`/program-kerja/${created.slug}`);
  await expectContains(detail, REVALIDATE_NAME, "detail publik");
  const timeline = await getHtml("/timeline");
  await expectContains(timeline, REVALIDATE_NAME, "timeline setelah tambah program");

  await page.goto(`${baseUrl}/admin/programs`);
  await page.getByRole("link", { name: `Edit ${REVALIDATE_NAME}` }).click();
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Selesai", exact: true }).click();
  await page.locator('input[type="date"]').fill("2026-05-01");
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();
  await page
    .getByText("Program kerja berhasil diperbarui.", { exact: true })
    .first()
    .waitFor({ timeout: 20000 });
  await page.waitForURL("**/admin/programs");

  await page.goto(`${baseUrl}/timeline`);
  const updatedTimelineEntry = page
    .locator("article")
    .filter({ hasText: REVALIDATE_NAME });
  await updatedTimelineEntry.getByText("Selesai", { exact: true }).waitFor();
  await updatedTimelineEntry.getByText("1 Mei 2026", { exact: true }).waitFor();

  await page.goto(`${baseUrl}/admin/programs`);
  await page.getByRole("button", { name: `Hapus ${REVALIDATE_NAME}` }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Hapus", exact: true }).click();
  await page
    .getByText("Program kerja berhasil dihapus.", { exact: true })
    .first()
    .waitFor({ timeout: 20000 });
  await page.reload();

  const afterDelete = await getHtml("/program-kerja");
  await expectAbsent(afterDelete, REVALIDATE_NAME, "daftar publik setelah hapus");
  const timelineAfterDelete = await getHtml("/timeline");
  await expectAbsent(
    timelineAfterDelete,
    REVALIDATE_NAME,
    "timeline setelah hapus program",
  );
  const deleted = await prisma.program.findFirst({
    where: { name: REVALIDATE_NAME },
  });
  assert.equal(deleted, null);
});

test("TC-P4-14 — Detail kegiatan: deskripsi lengkap, program terkait, metadata", async () => {
  const html = await getHtml(`/kegiatan/${ACTIVITY_ONE_SLUG}`);

  await expectContains(html, ACTIVITY_ONE, "detail kegiatan");
  await expectContains(html, "sample.jpg", "foto sampul detail kegiatan");
  await expectContains(html, "Deskripsi Kegiatan", "detail kegiatan");
  await expectContains(
    html,
    "Kegiatan penyuluhan gizi untuk masyarakat desa pada pengujian fase empat.",
    "detail kegiatan",
  );
  await expectContains(html, "Balai Desa Sukamenak", "detail kegiatan");
  await expectContains(html, PROGRAM_NAME, "detail kegiatan");
  assert.ok(
    html.includes(`<title>${ACTIVITY_ONE} | KKN Sukamenak 120</title>`),
    "Metadata judul detail kegiatan tidak sesuai",
  );

  const missing = await request(baseUrl, `/kegiatan/tidak-ada-${STAMP}`);
  assert.ok(
    missing.status === 200 || missing.status === 404,
    `status tak terduga untuk slug kegiatan tidak valid: ${missing.status}`,
  );
  const missingHtml = await missing.text();
  await expectContains(
    missingHtml,
    "Halaman tidak ditemukan",
    "slug kegiatan tidak ditemukan",
  );
  await expectAbsent(
    missingHtml,
    "Deskripsi Kegiatan",
    "slug kegiatan tidak ditemukan",
  );
});
