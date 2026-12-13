import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test, { after, before } from "node:test";

import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright-core";

import { request, signInWithCredentials } from "./auth-helpers.mjs";
import { resolveBaseUrl } from "./harness.mjs";
import { readEnv } from "./utils.mjs";

/**
 * BLACKBOX TEST — FASE 3 (CRUD Admin)
 *
 * Alur utama diuji lewat browser sungguhan (Microsoft Edge via playwright-core)
 * untuk memastikan Server Action, validasi form, revalidasi, dan UI bekerja
 * end-to-end. Fixture media & paginasi dibuat langsung di database agar fitur
 * yang bergantung pada Cloudinary tetap dapat diuji tanpa kredensial.
 *
 * Prasyarat: `npm run build` dan seed SUPER_ADMIN sudah dijalankan.
 */
const env = readEnv(".env");
const STAMP = Date.now();
const PREFIX = `E2E ${STAMP}`;
const USER_EMAIL = `e2e-${STAMP}@kkn120.local`;
const USER_PASSWORD = "E2ePassword123!";

const cloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET,
);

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

const data = {
  program: `${PREFIX} Program`,
  programEdited: `${PREFIX} Program Revisi`,
  activity: `${PREFIX} Kegiatan`,
  activityEdited: `${PREFIX} Kegiatan Revisi`,
  member: "",
  memberName: `${PREFIX} Anggota`,
  memberNameEdited: `${PREFIX} Anggota Revisi`,
  memberPhotoUrl: `https://res.cloudinary.com/demo/image/upload/${STAMP}.jpg`,
  media: `${PREFIX} Media`,
  mediaEdited: `${PREFIX} Media Revisi`,
};

function findEdge() {
  const found = EDGE_PATHS.find((candidate) => existsSync(candidate));
  if (!found) {
    throw new Error("Microsoft Edge tidak ditemukan untuk menjalankan UI test.");
  }
  return found;
}

async function waitForToast(message) {
  await page.getByText(message, { exact: true }).first().waitFor({ timeout: 20000 });
}

async function chooseOption(fieldLabel, optionLabel) {
  await page.getByRole("combobox", { name: fieldLabel }).click();
  await page.getByRole("option", { name: optionLabel, exact: true }).click();
}

async function rowText(name) {
  return page.locator("table").getByText(name, { exact: true }).count();
}

async function deleteRow(label, successMessage) {
  await page.getByRole("button", { name: `Hapus ${label}` }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Hapus", exact: true }).click();
  await waitForToast(successMessage);
  await page.reload();
}

async function loginAs(email, password) {
  await page.goto(`${baseUrl}/login`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await page.waitForURL("**/admin", { timeout: 30000 });
}

before(async () => {
  server = await resolveBaseUrl(3102);
  baseUrl = server.baseUrl;

  browser = await chromium.launch({
    executablePath: findEdge(),
    headless: true,
  });
  context = await browser.newContext();
  page = await context.newPage();

  await loginAs(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
});

after(async () => {
  try {
    await prisma.mediaItem.deleteMany({ where: { title: { startsWith: PREFIX } } });
    await prisma.outcome.deleteMany({ where: { title: { startsWith: PREFIX } } });
    await prisma.activity.deleteMany({ where: { title: { startsWith: PREFIX } } });
    await prisma.program.deleteMany({ where: { name: { startsWith: PREFIX } } });
    await prisma.member.deleteMany({
      where: { photoUrl: data.memberPhotoUrl },
    });
    await prisma.user.deleteMany({ where: { email: USER_EMAIL } });
  } finally {
    await prisma.$disconnect();
    await context?.close();
    await browser?.close();
    await server?.stop();
  }
});

test("TC-P3-01 — Semua rute admin/CRUD mengalihkan pengunjung tanpa login", async () => {
  const paths = [
    "/admin",
    "/admin/programs",
    "/admin/programs/new",
    "/admin/timeline",
    "/admin/timeline/new",
    "/admin/activities",
    "/admin/activities/new",
    "/admin/outcomes",
    "/admin/outcomes/new",
    "/admin/media",
    "/admin/media/new",
    "/admin/members",
    "/admin/members/new",
    "/admin/users",
    "/admin/users/new",
  ];

  for (const path of paths) {
    const response = await request(baseUrl, path);
    assert.ok([302, 307, 308].includes(response.status), `${path} status=${response.status}`);
    const location = response.headers.get("location") ?? "";
    assert.match(location, /\/login\?/, `${path} tidak mengalihkan ke /login`);
  }
});

test("TC-P3-02 — Upload API hanya untuk admin dan menangani Cloudinary belum dikonfigurasi", async () => {
  const anonymous = await request(baseUrl, "/api/upload", { method: "POST" });
  assert.equal(anonymous.status, 401);

  const anonymousMemberPhoto = await request(
    baseUrl,
    "/api/upload/member-photo",
    { method: "POST" },
  );
  assert.equal(anonymousMemberPhoto.status, 401);

  const anonymousContentCover = await request(
    baseUrl,
    "/api/upload/content-cover?type=program",
    { method: "POST" },
  );
  assert.equal(anonymousContentCover.status, 401);

  const login = await signInWithCredentials(baseUrl, {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  });
  const response = await request(baseUrl, "/api/upload", {
    method: "POST",
    jar: login.jar,
  });
  const body = await response.json();

  if (cloudinaryConfigured) {
    assert.equal(response.status, 200);
    assert.ok(body.signature && body.apiKey && body.cloudName);
  } else {
    assert.equal(response.status, 503);
    assert.match(body.error, /Upload dinonaktifkan/);
  }

  const memberPhotoResponse = await request(
    baseUrl,
    "/api/upload/member-photo",
    { method: "POST", jar: login.jar },
  );
  const memberPhotoBody = await memberPhotoResponse.json();
  if (cloudinaryConfigured) {
    assert.equal(memberPhotoResponse.status, 200);
    assert.equal(memberPhotoBody.resourceType, "image");
    assert.match(memberPhotoBody.publicId, /^kkn120-team-/);
  } else {
    assert.equal(memberPhotoResponse.status, 503);
  }

  for (const [type, prefix, folder] of [
    ["program", "kkn120-program-cover-", "kkn-sukamenak-120/covers/programs"],
    ["activity", "kkn120-activity-cover-", "kkn-sukamenak-120/covers/activities"],
  ]) {
    const coverResponse = await request(
      baseUrl,
      `/api/upload/content-cover?type=${type}`,
      { method: "POST", jar: login.jar },
    );
    const coverBody = await coverResponse.json();
    if (cloudinaryConfigured) {
      assert.equal(coverResponse.status, 200);
      assert.equal(coverBody.resourceType, "image");
      assert.equal(coverBody.folder, folder);
      assert.ok(coverBody.publicId.startsWith(prefix));
    } else {
      assert.equal(coverResponse.status, 503);
    }
  }

  const invalidCoverType = await request(
    baseUrl,
    "/api/upload/content-cover?type=member",
    { method: "POST", jar: login.jar },
  );
  assert.equal(invalidCoverType.status, 400);
});

test("TC-P3-SEO-01 — Robots, sitemap, dan icon website tersedia", async () => {
  const [robotsResponse, sitemapResponse, homeResponse] = await Promise.all([
    request(baseUrl, "/robots.txt"),
    request(baseUrl, "/sitemap.xml"),
    request(baseUrl, "/"),
  ]);
  assert.equal(robotsResponse.status, 200);
  assert.equal(sitemapResponse.status, 200);
  assert.equal(homeResponse.status, 200);

  const [robots, sitemap, home] = await Promise.all([
    robotsResponse.text(),
    sitemapResponse.text(),
    homeResponse.text(),
  ]);
  assert.match(robots, /Sitemap: https:\/\/kkn120-sukamenak\.vercel\.app\/sitemap\.xml/);
  assert.match(robots, /Disallow: \/admin/);
  assert.match(sitemap, /https:\/\/kkn120-sukamenak\.vercel\.app\/tim/);
  assert.doesNotMatch(sitemap, /\/admin/);
  assert.match(home, /images\/logo-bulat\.png/);
});

test("TC-P3-03 — Halaman daftar admin tampil setelah login", async () => {
  await page.goto(`${baseUrl}/admin`);
  await page.getByRole("button", { name: "Keluar" }).waitFor();

  const pages = [
    ["/admin/programs", "Tambah Program"],
    ["/admin/timeline", "Tambah Program"],
    ["/admin/activities", "Tambah Kegiatan"],
    ["/admin/outcomes", "Tambah Hasil"],
    ["/admin/media", "Tambah Media"],
    ["/admin/members", "Tambah Anggota"],
    ["/admin/users", "Tambah User"],
  ];

  for (const [path, buttonLabel] of pages) {
    const response = await page.goto(`${baseUrl}${path}`);
    assert.equal(response.status(), 200, `${path} tidak 200`);
    await page.getByRole("link", { name: buttonLabel }).waitFor();
    await page.locator("table").waitFor();
  }
});

test("TC-P3-04 — Validasi form program menampilkan pesan error", async () => {
  await page.goto(`${baseUrl}/admin/programs/new`);
  await page.getByRole("button", { name: "Simpan Program" }).click();

  await page.getByText("Nama program minimal 3 karakter").waitFor();
  await page.getByText("Deskripsi minimal 20 karakter").waitFor();
  await page.getByText("Tujuan minimal 3 karakter").waitFor();
  await page.getByText("Sasaran minimal 3 karakter").waitFor();

  assert.ok(page.url().endsWith("/admin/programs/new"));
});

test("TC-P3-05 — Buat program dengan dua tujuan & dua sasaran", async () => {
  await page.goto(`${baseUrl}/admin/timeline/new`);
  await page.getByRole("button", { name: "Pilih foto program" }).waitFor();

  await page.getByLabel("Nama Program").fill(data.program);
  await chooseOption("Kategori", "Tambahan");
  await chooseOption("Status", "Sedang Berjalan");
  await page.locator('input[type="date"]').fill("2026-02-01");
  await page
    .getByLabel("Deskripsi", { exact: true })
    .fill("Deskripsi program kerja untuk pengujian blackbox fase tiga.");

  await page.getByPlaceholder("Tujuan 1").fill("Meningkatkan kesadaran kesehatan");
  await page.getByRole("button", { name: "Tambah Tujuan" }).click();
  await page.getByPlaceholder("Tujuan 2").fill("Memperluas akses layanan posyandu");

  await page.getByPlaceholder("Sasaran 1").fill("Lanjut usia");
  await page.getByRole("button", { name: "Tambah Sasaran" }).click();
  await page.getByPlaceholder("Sasaran 2").fill("Ibu hamil");

  await page.getByRole("button", { name: "Simpan Program" }).click();

  await waitForToast("Program kerja berhasil dibuat.");
  await page.waitForURL("**/admin/timeline");
  assert.equal(await rowText(data.program), 1, "Program baru tidak muncul di tabel");
  await page.locator("table").getByText("Tambahan", { exact: true }).waitFor();
  await page.locator("table").getByText("Sedang Berjalan", { exact: true }).waitFor();
});

test("TC-P3-06 — Pencarian tabel dan edit program (slug ikut diperbarui)", async () => {
  await page.goto(`${baseUrl}/admin/timeline`);
  const search = page.getByLabel("Cari nama program...");
  await search.fill(data.program);
  await page.getByText(/1 data cocok/).waitFor();
  await search.fill("");

  await page.getByRole("link", { name: `Edit ${data.program}` }).click();
  await page.getByRole("heading", { name: "Edit Program Timeline" }).waitFor();

  await page.getByLabel("Nama Program").fill(data.programEdited);
  await chooseOption("Status", "Selesai");
  await page.locator('input[type="date"]').fill("2026-03-05");
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();

  await waitForToast("Program kerja berhasil diperbarui.");
  await page.waitForURL("**/admin/timeline");
  assert.equal(await rowText(data.programEdited), 1, "Nama program belum diperbarui");
  assert.equal(await rowText(data.program), 0, "Nama program lama masih tampil");
  await page.locator("table").getByText("Selesai", { exact: true }).waitFor();
});

test("TC-P3-07 — Buat kegiatan dan kaitkan ke program", async () => {
  await page.goto(`${baseUrl}/admin/activities/new`);
  await page.getByRole("button", { name: "Pilih foto kegiatan" }).waitFor();

  await page.getByLabel("Judul Kegiatan").fill(data.activity);
  await page.getByLabel("Tanggal").fill("2026-12-20");
  await page.getByLabel("Kategori").fill("Kesehatan");
  await page.getByLabel("Lokasi (opsional)").fill("Balai Desa Sukamenak");
  await page
    .getByLabel("Deskripsi", { exact: true })
    .fill("Kegiatan penyuluhan kesehatan masyarakat untuk pengujian fase tiga.");
  await page.getByRole("button", { name: data.programEdited }).click();

  await page.getByRole("button", { name: "Simpan Kegiatan" }).click();

  await waitForToast("Kegiatan berhasil dibuat.");
  await page.waitForURL("**/admin/activities");
  assert.equal(await rowText(data.activity), 1, "Kegiatan baru tidak muncul");
  await page.locator("table").getByText("Balai Desa Sukamenak").waitFor();
});

test("TC-P3-08 — Edit kegiatan memperbarui judul, kategori, dan lokasi", async () => {
  await page.goto(`${baseUrl}/admin/activities`);
  await page.getByRole("link", { name: `Edit ${data.activity}` }).click();
  await page.getByRole("heading", { name: "Edit Kegiatan" }).waitFor();

  await page.getByLabel("Judul Kegiatan").fill(data.activityEdited);
  await page.getByLabel("Kategori").fill("Pendidikan");
  await page.getByLabel("Lokasi (opsional)").fill("Aula Desa Sukamenak");
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();

  await waitForToast("Kegiatan berhasil diperbarui.");
  await page.waitForURL("**/admin/activities");
  assert.equal(await rowText(data.activityEdited), 1);
  await page.locator("table").getByText("Pendidikan").waitFor();
  await page.locator("table").getByText("Aula Desa Sukamenak").waitFor();
});

test("TC-P3-08A — CRUD hasil & dampak dan kaitkan ke program serta kegiatan", async () => {
  const outcome = `${PREFIX} Hasil`;
  const editedOutcome = `${PREFIX} Hasil Revisi`;

  await page.goto(`${baseUrl}/admin/outcomes/new`);
  await page.getByLabel("Judul Hasil & Dampak").fill(outcome);
  await page
    .getByLabel("Deskripsi Hasil")
    .fill("Dampak kegiatan yang dicatat untuk uji CRUD hasil dan dampak.");
  await page.getByRole("button", { name: data.programEdited }).click();
  await page.getByRole("button", { name: new RegExp(data.activityEdited) }).click();
  await page.getByRole("button", { name: "Tambah Bukti" }).click();
  await page.getByLabel("Nama Bukti").fill("Bukti hasil pengujian");
  await page
    .getByLabel("URL Bukti")
    .fill("https://example.com/bukti-hasil");
  await page.getByRole("button", { name: "Simpan Hasil & Dampak" }).click();

  await waitForToast("Hasil & dampak berhasil dibuat.");
  await page.waitForURL("**/admin/outcomes");
  await page.getByText(outcome, { exact: true }).waitFor();

  await page.getByRole("link", { name: `Edit ${outcome}` }).click();
  await page.getByLabel("Judul Hasil & Dampak").fill(editedOutcome);
  await chooseOption("Status Verifikasi", "Terverifikasi");
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();

  await waitForToast("Hasil & dampak berhasil diperbarui.");
  await page.waitForURL("**/admin/outcomes");
  await page.locator("table").getByText("Terverifikasi", { exact: true }).waitFor();

  const publicResults = await (await request(baseUrl, "/hasil-dampak")).text();
  assert.match(publicResults, new RegExp(editedOutcome));
  assert.match(publicResults, new RegExp(data.programEdited));
  assert.match(publicResults, new RegExp(data.activityEdited));
  assert.match(publicResults, /Bukti hasil pengujian/);

  const programPage = await (
    await request(baseUrl, `/program-kerja/${data.programEdited.toLowerCase().replaceAll(" ", "-")}`)
  ).text();
  assert.match(programPage, new RegExp(editedOutcome));
  assert.match(programPage, /Bukti hasil pengujian/);

  const activityPage = await (
    await request(baseUrl, `/kegiatan/${data.activityEdited.toLowerCase().replaceAll(" ", "-")}`)
  ).text();
  assert.match(activityPage, new RegExp(editedOutcome));

  await page.goto(`${baseUrl}/admin/outcomes`);
  await deleteRow(editedOutcome, "Hasil & dampak berhasil dihapus.");
  assert.equal(await rowText(editedOutcome), 0);
});

test("TC-P3-09 — CRUD nama admin-only, foto, dan peran anggota tim", async () => {
  await page.goto(`${baseUrl}/admin/members/new`);

  await page.getByLabel("Nama Anggota (opsional)").fill(data.memberName);
  await page.getByRole("button", { name: /Pilih foto anggota/ }).waitFor();
  await page.getByLabel("URL Foto").fill(data.memberPhotoUrl);
  assert.equal(
    await page.getByRole("button", { name: "Bendahara", exact: true }).count(),
    0,
    "Peran Bendahara tidak lagi tersedia di formulir",
  );
  assert.equal(
    await page.getByRole("button", { name: "Sekretaris", exact: true }).count(),
    0,
    "Peran Sekretaris tidak lagi tersedia di formulir",
  );
  await page.getByRole("button", { name: "Acara", exact: true }).click();
  await chooseOption("Visibilitas", "Tampilkan di halaman publik");
  await page.getByRole("button", { name: "Simpan Anggota" }).click();

  await waitForToast("Anggota tim berhasil ditambahkan.");
  await page.waitForURL("**/admin/members");
  const createdMember = await prisma.member.findFirst({
    where: { photoUrl: data.memberPhotoUrl },
  });
  assert.ok(createdMember, "Anggota baru tersimpan di database");
  assert.equal(createdMember.name, data.memberName);
  data.member = data.memberName;
  assert.equal(await rowText(data.member), 1);
  const memberRow = page.locator("table tr").filter({ hasText: data.member });
  await memberRow.getByText("Ya", { exact: true }).waitFor();
  await memberRow.getByText("Acara", { exact: true }).waitFor();

  const publicTeamResponse = await request(baseUrl, "/tim");
  assert.equal(publicTeamResponse.status, 200);
  assert.ok(
    !(await publicTeamResponse.text()).includes(data.memberName),
    "Nama anggota admin tidak tampil di halaman publik",
  );

  await page.getByRole("link", { name: `Edit ${data.member}` }).click();
  await page.getByRole("heading", { name: "Edit Anggota Tim" }).waitFor();
  await page.getByLabel("Nama Anggota (opsional)").fill(data.memberNameEdited);
  await page.getByRole("button", { name: "Steering committee", exact: true }).click();
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();

  await waitForToast("Anggota tim berhasil diperbarui.");
  await page.waitForURL("**/admin/members");
  data.member = data.memberNameEdited;
  await page
    .locator("table tr")
    .filter({ hasText: data.member })
    .getByText("Steering committee", { exact: true })
    .waitFor();

  const updatedPublicTeamResponse = await request(baseUrl, "/tim");
  assert.equal(updatedPublicTeamResponse.status, 200);
  assert.ok(
    !(await updatedPublicTeamResponse.text()).includes(data.memberNameEdited),
    "Nama anggota tetap tidak tampil di halaman publik setelah diedit",
  );
});

test("TC-P3-10 — User baru role ADMIN terbatas, tidak dapat membuka menu Users", async () => {
  await page.goto(`${baseUrl}/admin/users/new`);

  await page.getByLabel("Nama (opsional)").fill(`${PREFIX} User`);
  await page.getByLabel("Email").fill(USER_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(USER_PASSWORD);
  await chooseOption("Role", "Admin");
  await page.getByRole("button", { name: "Simpan User" }).click();

  await waitForToast("User berhasil dibuat.");
  await page.waitForURL("**/admin/users");
  assert.equal(await rowText(USER_EMAIL), 1);

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  try {
    await adminPage.goto(`${baseUrl}/login`);
    await adminPage.getByLabel("Email").fill(USER_EMAIL);
    await adminPage.getByLabel("Password", { exact: true }).fill(USER_PASSWORD);
    await adminPage.getByRole("button", { name: "Masuk" }).click();
    await adminPage.waitForURL("**/admin");

    assert.equal(await adminPage.getByRole("link", { name: "Users" }).count(), 0);
    await adminPage.getByRole("button", { name: "Keluar" }).waitFor();

    await adminPage.goto(`${baseUrl}/admin/users`);
    await adminPage.waitForURL("**/admin");
    assert.ok(!adminPage.url().endsWith("/admin/users"));

    await adminPage.getByRole("button", { name: "Keluar" }).click();
    await adminPage.waitForURL("**/login");
  } finally {
    await adminContext.close();
  }
});

test("TC-P3-11 — Super Admin tidak dapat menghapus akun sendiri", async () => {
  await page.goto(`${baseUrl}/admin/users`);
  await page.getByRole("button", { name: `Hapus ${env.ADMIN_EMAIL}` }).click();

  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Hapus", exact: true }).click();

  await waitForToast("Tidak dapat menghapus akun sendiri.");
  await dialog.getByRole("button", { name: "Batal" }).click();
  assert.equal(await rowText(env.ADMIN_EMAIL), 1, "Akun sendiri ikut terhapus");
});

test("TC-P3-12 — Media: edit & hapus data (fixture DB, upload terpisah)", async () => {
  const media = await prisma.mediaItem.create({
    data: {
      title: data.media,
      type: "image",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      cloudinaryId: "samples/sample",
      alt: "Foto dokumentasi pengujian media",
      permissionStatus: "APPROVED",
    },
  });

  await page.goto(`${baseUrl}/admin/media`);
  await page.locator("table").getByText(data.media, { exact: true }).waitFor();

  await page.getByRole("link", { name: `Edit ${data.media}` }).click();
  await page.getByRole("heading", { name: "Edit Media" }).waitFor();
  await page.getByLabel("Judul Media").fill(data.mediaEdited);
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();

  await waitForToast("Media berhasil diperbarui.");
  await page.waitForURL("**/admin/media");
  assert.equal(await rowText(data.mediaEdited), 1);

  await deleteRow(data.mediaEdited, "Media berhasil dihapus dari database.");
  assert.equal(await rowText(data.mediaEdited), 0);

  const remaining = await prisma.mediaItem.findUnique({ where: { id: media.id } });
  assert.equal(remaining, null, "Row media masih ada di database");
});

test(
  "TC-P3-13 — Upload media menampilkan error anggun saat Cloudinary belum dikonfigurasi",
  { skip: cloudinaryConfigured },
  async () => {
    await page.goto(`${baseUrl}/admin/media/new`);
    await page.getByText("Pilih file untuk diunggah").waitFor();

    await page.locator('input[type="file"]').setInputFiles({
      name: "contoh.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64",
      ),
    });

    await page.getByText(/Upload dinonaktifkan/).first().waitFor({ timeout: 20000 });
    assert.equal(
      await page.getByRole("button", { name: "Simpan Media" }).isDisabled(),
      true,
      "Tombol simpan media seharusnya tetap nonaktif tanpa upload",
    );
  },
);

test("TC-P3-14 — Hapus kegiatan, program, anggota, dan user lewat UI", async () => {
  await page.goto(`${baseUrl}/admin/activities`);
  await deleteRow(data.activityEdited, "Kegiatan berhasil dihapus.");
  assert.equal(await rowText(data.activityEdited), 0);

  await page.goto(`${baseUrl}/admin/timeline`);
  await deleteRow(data.programEdited, "Program kerja berhasil dihapus.");
  assert.equal(await rowText(data.programEdited), 0);

  await page.goto(`${baseUrl}/admin/members`);
  await deleteRow(data.member, "Anggota tim berhasil dihapus.");
  assert.equal(await rowText(data.member), 0);

  await page.goto(`${baseUrl}/admin/users`);
  await deleteRow(USER_EMAIL, "User berhasil dihapus.");
  assert.equal(await rowText(USER_EMAIL), 0);
});

test("TC-P3-15 — Paginasi DataTable (11 fixture → 2 halaman)", async () => {
  await prisma.member.createMany({
    data: Array.from({ length: 11 }, (_, index) => ({
      name: `${PREFIX} Paginasi ${index + 1}`,
      role: "Anggota",
      published: false,
    })),
  });

  await page.goto(`${baseUrl}/admin/members`);
  await page.getByText("Halaman 1 / 2").waitFor();
  await page.getByRole("button", { name: "Berikutnya" }).click();
  await page.getByText("Halaman 2 / 2").waitFor();
  assert.ok((await page.locator("table tbody tr").count()) > 0);
});
