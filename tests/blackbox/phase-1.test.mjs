import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { resolveBaseUrl } from "./harness.mjs";
import { assertTextAbsent, readEnv, walkFiles } from "./utils.mjs";

/**
 * BLACKBOX TEST — FASE 1 (Setup & Database)
 *
 * Aplikasi hanya diakses lewat HTTP. Tidak ada import ke modul internal app.
 * Prasyarat: `npm run build` sudah dijalankan.
 */
let server;
let baseUrl;

before(async () => {
  server = await resolveBaseUrl(3100);
  baseUrl = server.baseUrl;
});

after(async () => {
  await server?.stop();
});

test("TC-P1-01 — Beranda merespons 200 dan memakai bahasa Indonesia", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /<html[^>]+lang="id"/i);
});

test("TC-P1-02 — Metadata brand KKN Sukamenak 120 ter-render", async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  assert.match(html, /KKN Sukamenak 120/);
  assert.match(html, /Universitas Siliwangi/);
});

test("TC-P1-03 — Design token PRD tersedia di CSS publik", async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  const cssHrefs = [...html.matchAll(/<link[^>]+href="([^"]+\.css[^"]*)"/g)].map(
    (match) => match[1],
  );
  assert.ok(cssHrefs.length > 0, "Tidak ada file CSS pada halaman");

  const css = (
    await Promise.all(
      cssHrefs.map(async (href) => {
        const url = href.startsWith("http") ? href : `${baseUrl}${href}`;
        return (await fetch(url)).text();
      }),
    )
  ).join("\n");

  for (const token of [
    "--brand-slate",
    "--brand-copper",
    "--brand-gold",
    "--bg-primary",
    "--bg-secondary",
    "--text-main",
    "--text-muted",
  ]) {
    assert.ok(css.includes(token), `Token ${token} tidak ditemukan di CSS publik`);
  }
});

test("TC-P1-04 — Secret database & auth tidak bocor ke bundle client", async () => {
  const env = readEnv(".env");
  const distDir = process.env.NEXT_DIST_DIR || ".next";
  const files = walkFiles(`${distDir}/static`);
  const leaks = assertTextAbsent(files, [
    env.DATABASE_URL,
    env.DIRECT_URL,
    env.AUTH_SECRET,
    env.CLOUDINARY_API_SECRET,
    "kkn120sukamenak",
  ]);

  assert.deepEqual(leaks, [], `Secret bocor ke bundle: ${JSON.stringify(leaks)}`);
});

test("TC-P1-05 — Nama variabel rahasia tidak muncul di bundle client", async () => {
  const distDir = process.env.NEXT_DIST_DIR || ".next";
  const files = walkFiles(`${distDir}/static`);
  const leaks = assertTextAbsent(files, [
    "CLOUDINARY_API_SECRET",
    "AUTH_SECRET",
    "DIRECT_URL",
  ]);

  assert.deepEqual(leaks, [], `Nama variabel rahasia bocor: ${JSON.stringify(leaks)}`);
});

test("TC-P1-06 — Aset gambar/font tidak memakai referensi Geist lama", async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  assert.doesNotMatch(html, /geist/i);
});
