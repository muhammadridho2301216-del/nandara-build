import { expect, test, type Browser, type Page } from "@playwright/test";

import { ROLE_LABEL, ROLES, TAB_LABEL, visibleTabs, type Role } from "../../src/lib/roles";
import { loginAdmin, unique } from "./helpers";

/**
 * FR-A11 — multi-akun admin dengan peran jabatan.
 * Berjalan berurutan: akun dibuat di tes pertama lalu dipakai tes berikutnya.
 */
test.describe.configure({ mode: "serial" });

const PASSWORD = "sandi-uji-peran-2026";
const suffix = Date.now().toString(36).slice(-5);
const userOf = (role: Role) => `uji.${role.replace("_", "-")}.${suffix}`;

async function loginAs(page: Page, username: string, password = PASSWORD) {
  await page.goto("/admin");
  await page.fill("#admin-username", username);
  await page.fill("#admin-password", password);
  await page.click("button[type=submit]");
}

async function newSession(browser: Browser, role: Role) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.accept());
  await loginAs(page, userOf(role));
  await expect(page.getByRole("tablist", { name: "Menu admin" })).toBeVisible();
  return page;
}

async function openAccounts(page: Page) {
  await page.getByRole("tab", { name: "Akun" }).click();
  await expect(page.getByRole("button", { name: "Akun baru" })).toBeVisible();
}

async function createUser(page: Page, role: Role, username = userOf(role)) {
  await page.getByRole("button", { name: "Akun baru" }).click();
  const form = page.locator("form").filter({ hasText: "Simpan akun" });
  await form.getByLabel("Nama lengkap").fill(`Uji ${ROLE_LABEL[role]}`);
  await form.getByLabel("Nama pengguna").fill(username);
  await form.getByLabel("Jabatan").selectOption(role);
  await form.getByLabel("Kata sandi awal").fill(PASSWORD);
  await form.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page.locator("main li").filter({ hasText: username })).toBeVisible();
}

const tabNames = (page: Page) => page.getByRole("tablist", { name: "Menu admin" }).getByRole("tab");

test("akun bersama lama tetap bisa masuk & membuat akun untuk tiap jabatan", async ({ page }) => {
  await loginAdmin(page); // ADMIN_PASSWORD tanpa nama pengguna
  await expect(page.getByText("akun bersama lama")).toBeVisible();
  await expect(tabNames(page)).toHaveText(Object.values(TAB_LABEL).map((l) => new RegExp(l)));
  await openAccounts(page);
  for (const role of ROLES) await createUser(page, role);

  // Nama pengguna ganda & "admin" ditolak.
  await page.getByRole("button", { name: "Akun baru" }).click();
  const form = page.locator("form").filter({ hasText: "Simpan akun" });
  await form.getByLabel("Nama lengkap").fill("Ganda");
  await form.getByLabel("Nama pengguna").fill(userOf("pm"));
  await form.getByLabel("Kata sandi awal").fill(PASSWORD);
  await form.getByRole("button", { name: "Simpan akun" }).click();
  await expect(form.getByRole("alert")).toHaveText("Nama pengguna sudah dipakai");
  await form.getByLabel("Nama pengguna").fill("admin");
  await form.getByRole("button", { name: "Simpan akun" }).click();
  await expect(form.getByRole("alert")).toContainText("sudah dipakai sistem");
});

test("login per jabatan hanya menampilkan tab sesuai matriks akses", async ({ browser }) => {
  for (const role of ROLES) {
    const page = await newSession(browser, role);
    const expected = visibleTabs(role).map((t) => TAB_LABEL[t]);
    await expect(tabNames(page), role).toHaveText(expected.map((l) => new RegExp(`^${l}`)));
    await expect(page.getByRole("banner")).toContainText(ROLE_LABEL[role]);
    await page.context().close();
  }
});

test("kata sandi salah ditolak & sandi disimpan ter-hash", async ({ page }) => {
  await loginAs(page, userOf("pm"), "bukan-sandinya-123");
  await expect(page.getByRole("alert")).toHaveText("Nama pengguna atau kata sandi salah.");
  await loginAs(page, "tidak.ada", PASSWORD);
  await expect(page.getByRole("alert")).toHaveText("Nama pengguna atau kata sandi salah.");
  const { readFile } = await import("node:fs/promises");
  const raw = await readFile(".data-test/admin-users.json", "utf8");
  expect(raw).not.toContain(PASSWORD);
  expect(raw).toMatch(/"passwordHash": "scrypt\$/);
});

test("Owner hanya melihat: isian dinonaktifkan", async ({ browser }) => {
  const page = await newSession(browser, "owner");
  await page.getByRole("tab", { name: "Harga & termin" }).click();
  await expect(page.getByText("Mode lihat saja")).toBeVisible();
  await expect(page.locator("main input").first()).toBeDisabled();
  await page.getByRole("tab", { name: "Akun" }).click();
  await expect(page.getByRole("button", { name: "Akun baru" })).toHaveCount(0);
  await expect(page.getByLabel(`Jabatan Uji ${ROLE_LABEL.pm}`)).toBeDisabled();
  await page.context().close();
});

/** Request dari dalam halaman (cookie sesi ikut terkirim seperti di browser sungguhan). */
const fetchStatus = (page: Page, url: string) =>
  page.evaluate(async (u) => (await fetch(u, { cache: "no-store" })).status, url);
const uploadStatus = (page: Page, scope: "public" | "private") =>
  page.evaluate(async (sc) => {
    const fd = new FormData();
    fd.append("scope", sc);
    fd.append("file", new File(["%PDF-1.4\n%%EOF\n"], "a.pdf", { type: "application/pdf" }));
    return (await fetch("/api/admin/upload", { method: "POST", body: fd })).status;
  }, scope);

test("server menolak aksi di luar hak jabatan", async ({ browser }) => {
  const konten = await newSession(browser, "konten");
  expect(await fetchStatus(konten, "/api/leads.csv")).toBe(403);
  expect(await uploadStatus(konten, "private")).toBe(403);
  await konten.context().close();

  const marketing = await newSession(browser, "marketing");
  expect(await fetchStatus(marketing, "/api/leads.csv")).toBe(200);
  expect(await uploadStatus(marketing, "public")).toBe(403);
  await marketing.context().close();
});

test("Keuangan hanya bisa mengubah termin proyek berjalan", async ({ page, browser }) => {
  const judul = unique("Proyek Termin");
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page.getByRole("button", { name: "Proyek berjalan baru" }).click();
  await page.getByLabel("Judul proyek").fill(judul);
  await page.getByLabel("Nama klien").fill("Pak Termin");
  await page.getByLabel("No. WhatsApp klien").fill("0812-0000-1111");
  await page.getByLabel("Nilai kontrak (Rp)").fill("100000000");
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.locator("main li").filter({ hasText: judul })).toBeVisible();

  const keu = await newSession(browser, "keuangan");
  await expect(keu.getByRole("heading", { name: "Calon klien" })).toHaveCount(0);
  await expect(keu.getByRole("button", { name: "Proyek berjalan baru" })).toHaveCount(0);
  const row = keu.locator("main li").filter({ hasText: judul });
  await expect(row.getByRole("button", { name: /^Hapus/ })).toBeHidden();
  await row.getByRole("button", { name: "Ubah termin" }).click();
  await expect(keu.getByLabel("Judul proyek")).toBeDisabled();
  await keu.getByRole("button", { name: "Hitung dari skema termin" }).click();
  await keu.getByLabel("Status termin 1").selectOption("lunas");
  await keu.getByRole("button", { name: "Simpan termin" }).click();
  await expect(row).toBeVisible();
  await keu.context().close();

  // Tersimpan & data lain utuh.
  await page.reload();
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page
    .locator("main li")
    .filter({ hasText: judul })
    .getByRole("button", { name: "Ubah", exact: true })
    .click();
  await expect(page.getByLabel("Judul proyek")).toHaveValue(judul);
  await expect(page.getByLabel("Status termin 1")).toHaveValue("lunas");
});

test("Admin website mengelola akun: nonaktifkan & reset sandi langsung berlaku", async ({
  browser,
}) => {
  const admin = await newSession(browser, "admin_web");
  await expect(tabNames(admin).filter({ hasText: "Calon klien" })).toHaveCount(0);
  await openAccounts(admin);
  const target = `uji.nonaktif.${suffix}`;
  await createUser(admin, "pm", target);
  const own = admin.locator("main li").filter({ hasText: userOf("admin_web") });
  await expect(own.getByRole("button", { name: "Nonaktifkan" })).toHaveCount(0);

  // Akun target sedang masuk di perangkat lain.
  const victimCtx = await browser.newContext();
  const victim = await victimCtx.newPage();
  await loginAs(victim, target);
  await expect(victim.getByRole("tab", { name: "Proyek berjalan" })).toBeVisible();

  // Nonaktifkan → sesi yang berjalan langsung berakhir & tidak bisa masuk lagi.
  const row = admin.locator("main li").filter({ hasText: target });
  await row.getByRole("button", { name: "Nonaktifkan" }).click();
  await expect(row).toContainText("nonaktif");
  await victim.reload();
  await expect(victim.locator("#admin-password")).toBeVisible();
  await loginAs(victim, target);
  await expect(victim.getByRole("alert")).toContainText("dinonaktifkan");

  // Aktifkan lagi + reset sandi: sesi lama berakhir, sandi lama ditolak, sandi baru diterima.
  await row.getByRole("button", { name: "Aktifkan" }).click();
  await loginAs(victim, target);
  await expect(victim.getByRole("tab", { name: "Proyek berjalan" })).toBeVisible();
  await row.getByRole("button", { name: `Reset kata sandi Uji ${ROLE_LABEL.pm}` }).click();
  await row.getByLabel(`Kata sandi baru untuk ${target}`).fill("sandi-baru-yang-panjang");
  await row.getByRole("button", { name: "Simpan sandi" }).click();
  await expect(row.getByRole("status")).toHaveText("Kata sandi baru tersimpan.");
  await victim.reload();
  await expect(victim.locator("#admin-password")).toBeVisible();
  await loginAs(victim, target);
  await expect(victim.getByRole("alert")).toHaveText("Nama pengguna atau kata sandi salah.");
  await loginAs(victim, target, "sandi-baru-yang-panjang");
  await expect(victim.getByRole("tab", { name: "Proyek berjalan" })).toBeVisible();

  await victimCtx.close();
  await admin.context().close();
});
