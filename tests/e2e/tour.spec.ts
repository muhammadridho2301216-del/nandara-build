import { readFile } from "node:fs/promises";

import { expect, test, type Browser, type Page } from "@playwright/test";

import { FIXTURES, loginAdmin, unique } from "./helpers";

/** FR-W3 — tur virtual 360° (Pannellum). Berurutan: proyek dibuat di tes pertama. */
test.describe.configure({ mode: "serial" });

type Stored = {
  id: string;
  judul: string;
  kode: string;
  tur: { ruang: { nama: string; versi: { id: string; milestone: string }[] }[] };
};

const A = { judul: unique("Rumah Tur A"), wa: "0812-5656-1111", wa4: "1111" };
const B = { judul: unique("Rumah Tur B"), wa: "0812-7878-2222", wa4: "2222" };

async function stored(judul: string): Promise<Stored> {
  const all = JSON.parse(await readFile(".data-test/client-projects.json", "utf8")) as Stored[];
  return all.find((p) => p.judul === judul)!;
}

async function newProject(page: Page, p: typeof A, nama: string) {
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page.getByRole("button", { name: "Proyek berjalan baru" }).click();
  await page.getByLabel("Judul proyek").fill(p.judul);
  await page.getByLabel("Nama klien").fill(nama);
  await page.getByLabel("No. WhatsApp klien").fill(p.wa);
}

async function addPanorama(page: Page, i: number, milestone: string, file: string, count: number) {
  await page.getByLabel(`Milestone panorama ${i}`).fill(milestone);
  await page.getByLabel(`File panorama ${i}`).setInputFiles(FIXTURES + file);
  await expect(
    page
      .getByTestId("tur-ruang")
      .nth(i - 1)
      .getByTestId("tur-versi"),
  ).toHaveCount(count, { timeout: 20_000 });
}

async function clientPage(browser: Browser, kode: string, wa4: string) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/pantau");
  await page.fill("#kode", kode);
  await page.fill("#wa4", wa4);
  await page.click("button[type=submit]");
  await expect(page.getByTestId("progres-proyek")).toBeVisible();
  return page;
}

const pannellumRequested = (page: Page) =>
  page.evaluate(() =>
    performance.getEntriesByType("resource").some((r) => r.name.includes("pannellum")),
  );

test("admin: ruangan, panorama per milestone (versi lama tersimpan), titik navigasi", async ({
  page,
}) => {
  page.on("dialog", (d) => d.accept());
  await loginAdmin(page);
  await newProject(page, B, "Pak Lain");
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.locator("main li").filter({ hasText: B.judul })).toBeVisible();

  await newProject(page, A, "Bu Tur");
  await page.getByRole("button", { name: "Tambah ruangan" }).click();
  await page.getByLabel("Nama ruangan 1").fill("Ruang tamu");
  await addPanorama(page, 1, "Struktur", "pano-tamu.jpg", 1);
  await page.getByRole("button", { name: "Tambah ruangan" }).click();
  await page.getByLabel("Nama ruangan 2").fill("Dapur");
  await addPanorama(page, 2, "Struktur", "pano-dapur.jpg", 1);
  // Perbarui per milestone: versi lama tetap ada, yang baru jadi "terbaru".
  await addPanorama(page, 1, "Finishing", "pano-tamu.jpg", 2);
  const versiTamu = page.getByTestId("tur-ruang").nth(0).getByTestId("tur-versi");
  await expect(versiTamu.nth(0)).toContainText("Struktur");
  await expect(versiTamu.nth(1)).toContainText("Finishing");
  await expect(versiTamu.nth(1)).toContainText("terbaru");
  await expect(versiTamu.nth(1)).toContainText("2048×1024");

  // Milestone wajib diisi sebelum unggah.
  await page.getByLabel("File panorama 2").setInputFiles(FIXTURES + "pano-dapur.jpg");
  await expect(page.getByRole("alert")).toContainText("Isi label milestone untuk Dapur");

  // Titik navigasi tanpa tujuan → tidak bisa disimpan.
  await page.getByTestId("tur-ruang").nth(0).getByRole("button", { name: "Tambah titik" }).click();
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.getByRole("alert").last()).toContainText(
    'pilih ruangan tujuan untuk semua titik navigasi di "Ruang tamu"',
  );
  await page.getByLabel("Tujuan titik 1.1").selectOption({ label: "Ke Dapur" });
  await page.getByTestId("tur-ruang").nth(1).getByRole("button", { name: "Tambah titik" }).click();
  await page.getByLabel("Tujuan titik 2.1").selectOption({ label: "Ke Ruang tamu" });
  await page.getByLabel("Yaw titik 2.1").fill("180");

  // Pratinjau di admin memakai viewer yang sama; titik bisa diambil dari arah tampilan.
  await page.getByTestId("tur-ruang").nth(1).getByRole("button", { name: "Pratinjau" }).click();
  await expect(page.getByTestId("tur-viewer")).toHaveAttribute("data-status", "siap", {
    timeout: 20_000,
  });
  await page.getByRole("button", { name: "Titik di tengah tampilan" }).click();
  await expect(page.getByLabel("Yaw titik 2.2")).toHaveValue("0");
  await page.getByRole("button", { name: "Hapus titik 2.2" }).click();

  await page.getByRole("button", { name: "Simpan proyek" }).click();
  const row = page.locator("main li").filter({ hasText: A.judul });
  await expect(row).toBeVisible();

  const saved = await stored(A.judul);
  expect(saved.tur.ruang.map((r) => r.nama)).toEqual(["Ruang tamu", "Dapur"]);
  expect(saved.tur.ruang[0]!.versi.map((v) => v.milestone)).toEqual(["Struktur", "Finishing"]);

  // Log aktivitas mencatat unggahan panorama.
  await row.getByRole("button", { name: "Ubah", exact: true }).click();
  await expect(page.getByRole("list", { name: "Log aktivitas proyek" })).toContainText(
    "Mengunggah panorama 360° Ruang tamu (Struktur), Ruang tamu (Finishing), Dapur (Struktur).",
  );
});

test("/pantau: Pannellum dimuat lazy, navigasi antar ruangan & pilihan milestone", async ({
  browser,
}) => {
  const a = await stored(A.judul);
  const client = await clientPage(browser, a.kode, A.wa4);
  const card = client.locator("section").filter({ hasText: "Tur virtual 360°" });
  await expect(card).toContainText("2 ruangan");
  // Belum dibuka → skrip/CSS Pannellum belum diunduh.
  expect(await pannellumRequested(client)).toBe(false);

  await card.getByRole("button", { name: "Buka tur 360°" }).click();
  await expect(card.getByTestId("tur-viewer")).toHaveAttribute("data-status", "siap", {
    timeout: 20_000,
  });
  expect(await pannellumRequested(client)).toBe(true);
  const caption = card.getByTestId("tur-keterangan");
  await expect(caption).toContainText("Ruang tamu · Finishing");

  // Titik navigasi di dalam tur → pindah ke Dapur.
  const hotspot = card.locator(".pnlm-hotspot-base.pnlm-scene").first();
  await expect(hotspot).toBeAttached();
  await hotspot.click({ force: true });
  await expect(caption).toContainText("Dapur · Struktur");
  await expect(card.getByRole("button", { name: "Dapur" })).toHaveAttribute("aria-pressed", "true");

  // Tombol ruangan & versi milestone lama.
  await card.getByRole("button", { name: "Ruang tamu" }).click();
  await expect(caption).toContainText("Ruang tamu · Finishing");
  const lama = a.tur.ruang[0]!.versi[0]!.id;
  const req = client.waitForRequest((r) => r.url().includes(`/api/portal/file/${lama}`));
  await card.getByLabel("Milestone").selectOption(lama);
  await req;
  await expect(caption).toContainText("Ruang tamu · Struktur");
  await expect(card.getByTestId("tur-viewer")).toHaveAttribute("data-status", "siap", {
    timeout: 20_000,
  });
  await client.context().close();
});

test("akses panorama mengikuti FR-C5: proyek lain & tanpa sesi ditolak", async ({ browser }) => {
  const a = await stored(A.judul);
  const b = await stored(B.judul);
  const fileA = `/api/portal/file/${a.tur.ruang[0]!.versi[1]!.id}`;

  const owner = await clientPage(browser, a.kode, A.wa4);
  expect(await owner.evaluate(async (u) => (await fetch(u)).status, fileA)).toBe(200);
  await owner.context().close();

  const other = await clientPage(browser, b.kode, B.wa4);
  await expect(other.locator("section").filter({ hasText: "Tur virtual 360°" })).toHaveCount(0);
  expect(await other.evaluate(async (u) => (await fetch(u)).status, fileA)).toBe(403);
  await other.context().close();

  const anon = await (await browser.newContext()).newPage();
  await anon.goto("/");
  expect(await anon.evaluate(async (u) => (await fetch(u)).status, fileA)).toBe(403);
  await anon.context().close();
});
