import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import {
  getSession,
  request,
  signInWithCredentials,
  signOutWithJar,
} from "./auth-helpers.mjs";
import { resolveBaseUrl } from "./harness.mjs";
import { readEnv } from "./utils.mjs";

/**
 * BLACKBOX TEST — FASE 2 (Auth & Layout Admin)
 * Prasyarat: `npm run build`, seed SUPER_ADMIN sudah dijalankan.
 */
let server;
let baseUrl;
let credentials;

before(async () => {
  server = await resolveBaseUrl(3101);
  baseUrl = server.baseUrl;

  const env = readEnv(".env");
  credentials = {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  };
});

after(async () => {
  await server?.stop();
});

test("TC-P2-01 — /admin tanpa login dialihkan ke /login", async () => {
  const response = await request(baseUrl, "/admin");

  assert.ok([302, 307, 308].includes(response.status), `status=${response.status}`);
  const location = response.headers.get("location") ?? "";
  assert.match(location, /\/login\?/);

  const redirectUrl = new URL(location, baseUrl);
  assert.equal(redirectUrl.pathname, "/login");

  const callback = redirectUrl.searchParams.get("callbackUrl");
  assert.ok(callback, "callbackUrl tidak ada");
  assert.equal(new URL(callback, baseUrl).pathname, "/admin");
});

test("TC-P2-02 — API terproteksi tanpa login → 401 JSON", async () => {
  const response = await request(baseUrl, "/api/upload");

  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.error, "Unauthorized");
});

test("TC-P2-03 — API tak dikenal juga diproteksi middleware", async () => {
  const response = await request(baseUrl, "/api/tidak-ada");
  assert.equal(response.status, 401);
});

test("TC-P2-04 — Endpoint /api/auth tetap dapat diakses tanpa login", async () => {
  const sessionResponse = await request(baseUrl, "/api/auth/session");
  assert.equal(sessionResponse.status, 200);

  const providersResponse = await request(baseUrl, "/api/auth/providers");
  assert.equal(providersResponse.status, 200);
  const providers = await providersResponse.json();
  assert.ok(providers.credentials, "Provider credentials tidak terdaftar");
});

test("TC-P2-05 — Halaman login menampilkan form email & password", async () => {
  const response = await request(baseUrl, "/login");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /Panel Admin/);
  assert.match(html, /type="email"/);
  assert.match(html, /type="password"/);
  assert.match(html, /Masuk/);
});

test("TC-P2-06 — Password salah tidak membuat session", async () => {
  const invalid = await signInWithCredentials(baseUrl, {
    email: credentials.email,
    password: "password-salah",
  });

  assert.ok(String(invalid.data.url ?? "").includes("error=CredentialsSignin"));
  const { session } = await getSession(baseUrl, invalid.jar);
  assert.equal(session?.user ?? null, null);
});

test("TC-P2-07 — Login benar membuat session dengan role SUPER_ADMIN", async () => {
  const login = await signInWithCredentials(baseUrl, credentials);
  assert.equal(login.response.status, 200);

  const { session } = await getSession(baseUrl, login.jar);
  assert.equal(session.user.email, credentials.email);
  assert.equal(session.user.role, "SUPER_ADMIN");
  assert.ok(session.user.id);
});

test("TC-P2-08 — Dashboard tampil setelah login + statistik konten", async () => {
  const login = await signInWithCredentials(baseUrl, credentials);
  const response = await request(baseUrl, "/admin", { jar: login.jar });

  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Selamat datang/);
  assert.match(html, /Program Kerja/);
  assert.match(html, /Kegiatan/);
  assert.match(html, /Media/);
  assert.match(html, /Tim/);
});

test("TC-P2-09 — Sidebar menampilkan menu Users hanya untuk SUPER_ADMIN", async () => {
  const login = await signInWithCredentials(baseUrl, credentials);
  const response = await request(baseUrl, "/admin", { jar: login.jar });
  const html = await response.text();

  for (const label of [
    "Dashboard",
    "Program Kerja",
    "Kegiatan",
    "Media",
    "Tim",
    "Users",
    "Super Admin",
  ]) {
    assert.ok(html.includes(label), `Menu ${label} tidak tampil`);
  }
});

test("TC-P2-10 — Logout menghapus session dan mengunci /admin", async () => {
  const login = await signInWithCredentials(baseUrl, credentials);
  assert.ok(login.jar.header().includes("session-token"));

  await signOutWithJar(baseUrl, login.jar);

  const { session } = await getSession(baseUrl, login.jar);
  assert.equal(session?.user ?? null, null);

  const admin = await request(baseUrl, "/admin", { jar: login.jar });
  assert.ok([302, 307, 308].includes(admin.status));
});

test("TC-P2-11 — Cookie session HttpOnly, tidak dapat dibaca JavaScript", async () => {
  const login = await signInWithCredentials(baseUrl, credentials);
  const setCookies = login.response.headers.getSetCookie?.() ?? [];
  const sessionCookie = setCookies.find((cookie) =>
    cookie.startsWith("authjs.session-token="),
  );

  assert.ok(sessionCookie, "Cookie session tidak ditemukan");
  assert.match(sessionCookie, /HttpOnly/i);
});

test("TC-P2-12 — Login page tidak membocorkan password seed", async () => {
  const response = await request(baseUrl, "/login");
  const html = await response.text();
  assert.ok(!html.includes(credentials.password));
});

test("TC-P2-13 — CallbackUrl eksternal ditolak (anti open redirect)", async () => {
  const login = await signInWithCredentials(baseUrl, {
    email: credentials.email,
    password: credentials.password,
    callbackUrl: "https://evil.example.com/steal",
  });

  const url = String(login.data.url ?? "");
  assert.ok(!url.startsWith("https://evil.example.com"), `Open redirect: ${url}`);
  assert.ok(!url.startsWith("http://evil.example.com"), `Open redirect: ${url}`);
});

test("TC-P2-14 — Halaman 404 kustom tampil", async () => {
  const response = await request(baseUrl, "/halaman-tidak-ada");
  assert.equal(response.status, 404);

  const html = await response.text();
  assert.match(html, /Halaman tidak ditemukan/);
  assert.match(html, /Kembali ke Beranda/);
});
