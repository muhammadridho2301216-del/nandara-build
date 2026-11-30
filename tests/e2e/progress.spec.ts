import { mkdir, readFile, writeFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";

import { loginAdmin, unique } from "./helpers";

/** FR-W1 — progres fisik berbobot. */

const DATA_FILE = ".data-test/client-projects.json";

async function newProject(page: Page, judul: string, wa: string) {
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page.getByRole("button", { name: "Proyek berjalan baru" }).click();
  await page.getByLabel("Judul proyek").fill(judul);
  await page.getByLabel("Nama klien").fill("Pak Bobot");
  await page.getByLabel("No. WhatsApp klien").fill(wa);
}

async function addWork(
  page: Page,
  i: number,
  nama: string,
  bobot: string,
  subs: [string, string, boolean][],
) {
  await page.getByRole("button", { name: "Tambah pekerjaan" }).click();
  await page.getByLabel(`Nama pekerjaan ${i}`).fill(nama);
  await page.getByLabel(`Bobot pekerjaan ${i}`).fill(bobot);
  for (const [j, [sub, b, done]] of subs.entries()) {
    await page
      .getByRole("button", { name: "Tambah sub-pekerjaan" })
      .nth(i - 1)
      .click();
    await page.getByLabel(`Sub ${i}.${j + 1}`, { exact: true }).fill(sub);
    await page.getByLabel(`Bobot sub ${i}.${j + 1}`).fill(b);
    if (done) await page.getByLabel(`Selesai sub ${i}.${j + 1}`).check();
  }
}

async function clientLogin(page: Page, kode: string, wa4: string) {
  await page.goto("/pantau");
  await page.fill("#kode", kode);
  await page.fill("#wa4", wa4);
  await page.click("button[type=submit]");
}

test("persen pekerjaan & proyek dihitung otomatis dari bobot (2 desimal)", async ({
  page,
  browser,
}) => {
  const judul = unique("Rumah Berbobot");
  await newProject(page, judul, "0812-1111-2222");
  // Struktur 60%: 1 dari 2 sub (50/50) selesai → 50,00%
  await addWork(page, 1, "Struktur", "60", [
    ["Pondasi", "50", true],
    ["Kolom & balok", "50", false],
  ]);
  // Finishing 40%: 1 dari 3 sub (33,33/33,33/33,34) selesai → 33,33%
  await addWork(page, 2, "Finishing", "40", [
    ["Keramik", "33.33", true],
    ["Cat", "33.33", false],
    ["Kusen", "33.34", false],
  ]);
  await expect(page.getByTestId("persen-pekerjaan-1")).toHaveText("50,00%");
  await expect(page.getByTestId("persen-pekerjaan-2")).toHaveText("33,33%");
  // 60 × 50% + 40 × 33,33% = 30 + 13,332 → 43,33%
  await expect(page.getByTestId("progres-proyek")).toHaveText("43,33%");
  await expect(page.getByTestId("total-bobot")).toHaveText("Total bobot pekerjaan 100,00%");
  await expect(page.getByText("Bobot belum valid")).toHaveCount(0);

  await page.getByRole("button", { name: "Simpan proyek" }).click();
  const item = page.locator("main li").filter({ hasText: judul });
  await expect(item).toContainText("43,33%");
  const kode = (await item.locator("span.font-mono.tracking-wider").innerText()).trim();

  const client = await (await browser.newContext()).newPage();
  await clientLogin(client, kode, "2222");
  await expect(client.getByTestId("progres-proyek")).toHaveText("43,33%");
  await expect(client.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "43.33");
  const card = client.locator("section").filter({ hasText: "Progres per pekerjaan" });
  await expect(card.locator("li").filter({ hasText: "Struktur" }).first()).toContainText("50,00%");
  await expect(card.locator("li").filter({ hasText: "Finishing" }).first()).toContainText("33,33%");
  await client.context().close();
});

test("total bobot ≠ 100% diberi peringatan jelas & tidak bisa disimpan", async ({ page }) => {
  const judul = unique("Rumah Bobot Salah");
  await newProject(page, judul, "0812-3333-4444");
  await addWork(page, 1, "Struktur", "60", [["Pondasi", "100", true]]);
  await addWork(page, 2, "Atap", "30", [["Rangka atap", "100", false]]);

  // Kurang 10%.
  await expect(page.getByTestId("total-bobot")).toHaveText("Total bobot pekerjaan 90,00%");
  const warning = page.getByRole("status").filter({ hasText: "Bobot belum valid" });
  await expect(warning).toContainText(
    "Total bobot pekerjaan 90,00% — harus tepat 100,00% (kurang 10,00%).",
  );
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.getByRole("alert")).toContainText("harus tepat 100,00%");

  // Lebih 5%.
  await page.getByLabel("Bobot pekerjaan 2").fill("45");
  await expect(warning).toContainText(
    "Total bobot pekerjaan 105,00% — harus tepat 100,00% (kelebihan 5,00%).",
  );

  // Total pekerjaan benar, tetapi total sub salah.
  await page.getByLabel("Bobot pekerjaan 2").fill("40");
  await page.getByLabel("Bobot sub 2.1").fill("80");
  await expect(warning).toContainText(
    'Total bobot sub-pekerjaan "Atap" 80,00% — harus tepat 100,00%.',
  );
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.getByRole("alert")).toContainText('sub-pekerjaan "Atap"');

  // Pekerjaan tanpa sub ditolak.
  await page.getByLabel("Bobot sub 2.1").fill("100");
  await page.getByLabel("Bobot pekerjaan 2").fill("20");
  await page.getByRole("button", { name: "Tambah pekerjaan" }).click();
  await page.getByLabel("Nama pekerjaan 3").fill("Pagar");
  await expect(page.getByLabel("Bobot pekerjaan 3")).toHaveValue("20");
  await expect(warning).toContainText('"Pagar" belum punya sub-pekerjaan.');

  // Setelah diperbaiki, peringatan hilang dan proyek tersimpan: 60 × 100% = 60,00%.
  await page.getByRole("button", { name: "Hapus pekerjaan 3" }).click();
  await page.getByLabel("Bobot pekerjaan 2").fill("40");
  await expect(warning).toHaveCount(0);
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.locator("main li").filter({ hasText: judul })).toContainText("60,00%");
});

test("proyek lama dengan progres manual dimigrasikan tanpa mengubah angka di portal", async ({
  page,
  browser,
}) => {
  // Data persis seperti yang tersimpan sebelum FR-W1: hanya `progres`, tanpa `pekerjaan`.
  const judul = unique("Proyek Lama");
  const now = new Date().toISOString();
  const legacy = {
    id: `lama-${Date.now()}`,
    kode: "MGRS-AB23",
    createdAt: now,
    updatedAt: now,
    namaKlien: "Bu Lama",
    waKlien: "081255556666",
    judul,
    lokasi: "Malang",
    mulai: "2026-09-01",
    target: "2027-01-31",
    nilaiKontrak: 300000000,
    progres: 65,
    status: "berjalan",
    tahapan: [],
    termin: [],
    laporan: [],
    dokumen: [],
    aktif: true,
  };
  const all = JSON.parse(await readFile(DATA_FILE, "utf8").catch(() => "[]")) as unknown[];
  await mkdir(".data-test", { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify([...all, legacy], null, 2));

  // Portal klien: angka tetap 65 (kini tampil 2 desimal), sebagai satu pekerjaan 100%.
  const client = await (await browser.newContext()).newPage();
  await clientLogin(client, "MGRS-AB23", "6666");
  await expect(client.getByTestId("progres-proyek")).toHaveText("65,00%");
  await expect(client.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "65");
  const card = client.locator("section").filter({ hasText: "Progres per pekerjaan" });
  await expect(card).toContainText("Progres sebelumnya");
  await expect(card).toContainText("Bobot 100,00% dari proyek");

  // Admin: tampil sebagai pekerjaan berbobot 100% yang valid; simpan → tersimpan permanen.
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  const item = page.locator("main li").filter({ hasText: judul });
  await expect(item).toContainText("65,00%");
  await item.getByRole("button", { name: "Ubah", exact: true }).click();
  await expect(page.getByLabel("Nama pekerjaan 1")).toHaveValue("Progres sebelumnya");
  await expect(page.getByLabel("Bobot pekerjaan 1")).toHaveValue("100");
  await expect(page.getByLabel("Bobot sub 1.1")).toHaveValue("65");
  await expect(page.getByLabel("Selesai sub 1.1")).toBeChecked();
  await expect(page.getByLabel("Bobot sub 1.2")).toHaveValue("35");
  await expect(page.getByLabel("Selesai sub 1.2")).not.toBeChecked();
  await expect(page.getByTestId("progres-proyek")).toHaveText("65,00%");
  await expect(page.getByText("Bobot belum valid")).toHaveCount(0);
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(item).toContainText("65,00%");

  const saved = (
    JSON.parse(await readFile(DATA_FILE, "utf8")) as (typeof legacy & {
      pekerjaan?: { nama: string; bobot: number }[];
    })[]
  ).find((p) => p.id === legacy.id)!;
  expect(saved.progres).toBe(65);
  expect(saved.pekerjaan).toHaveLength(1);
  expect(saved.pekerjaan![0]).toMatchObject({ nama: "Progres sebelumnya", bobot: 100 });

  await client.reload();
  await expect(client.getByTestId("progres-proyek")).toHaveText("65,00%");
  await client.context().close();
});
