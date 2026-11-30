import { expect, test, type Page } from "@playwright/test";

import { FIXTURES, TINY_PDF, loginAdmin, unique } from "./helpers";

/** FR-W2 (galeri dokumentasi) & FR-W8 (log aktivitas proyek). */

async function newProject(page: Page, judul: string, nama: string, wa: string) {
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page.getByRole("button", { name: "Proyek berjalan baru" }).click();
  await page.getByLabel("Judul proyek").fill(judul);
  await page.getByLabel("Nama klien").fill(nama);
  await page.getByLabel("No. WhatsApp klien").fill(wa);
}

const galeriInput = (page: Page) => page.getByLabel("Tambah foto atau video galeri");
const captions = (page: Page) =>
  page.getByTestId("galeri-item").locator("p.font-mono, figcaption span.truncate");

async function saveAndGetKode(page: Page, judul: string) {
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  const item = page.locator("main li").filter({ hasText: judul });
  await expect(item).toBeVisible();
  return (await item.locator("span.font-mono.tracking-wider").innerText()).trim();
}

test("galeri: nama file asli, tanggal ambil, sortir & counter di admin dan /pantau", async ({
  page,
  browser,
}) => {
  const judul = unique("Rumah Galeri");
  await newProject(page, judul, "Bu Galeri", "0812-7777-8888");

  await galeriInput(page).setInputFiles([
    FIXTURES + "foto-exif.jpg",
    FIXTURES + "video-1.mp4",
    FIXTURES + "foto-1.webp",
  ]);
  await expect(page.getByTestId("galeri-item")).toHaveCount(3, { timeout: 20_000 });
  await expect(page.getByTestId("galeri-counter")).toHaveText("3 item · 2 foto · 1 video");
  // Tanggal ambil dari EXIF DateTimeOriginal (bukan tanggal file).
  await expect(page.getByLabel("Tanggal ambil foto-exif.jpg")).toHaveValue("2026-10-15");
  // Tanggal file lain bisa dikoreksi.
  await page.getByLabel("Tanggal ambil foto-1.webp").fill("2026-11-25");
  await page.getByLabel("Tanggal ambil video-1.mp4").fill("2026-11-01");

  // Foto laporan progres ikut masuk galeri.
  await page.getByRole("button", { name: "Tambah laporan" }).click();
  await page.getByLabel("Judul laporan 1").fill("Minggu 1");
  await page.getByLabel("Tanggal laporan 1").fill("2026-11-10");
  await page
    .locator('input[type=file][accept="image/jpeg,image/png,image/webp"]')
    .first()
    .setInputFiles(FIXTURES + "foto-2.webp");
  await expect(page.getByTestId("galeri-item")).toHaveCount(4, { timeout: 20_000 });
  await page.getByLabel("Tanggal ambil foto-2.webp").fill("2026-11-10");

  const terbaru = ["foto-1.webp", "foto-2.webp", "video-1.mp4", "foto-exif.jpg"];
  await expect(captions(page)).toHaveText(terbaru);
  await page.getByRole("button", { name: "terlama" }).click();
  await expect(captions(page)).toHaveText([...terbaru].reverse());

  const kode = await saveAndGetKode(page, judul);

  // Klien
  const client = await (await browser.newContext()).newPage();
  await client.goto("/pantau");
  await client.fill("#kode", kode);
  await client.fill("#wa4", "8888");
  await client.click("button[type=submit]");
  const card = client.locator("section").filter({ hasText: "Galeri dokumentasi" });
  await expect(card.getByTestId("galeri-counter")).toHaveText("4 item · 3 foto · 1 video");
  await expect(captions(client)).toHaveText(terbaru);
  await expect(card.getByTestId("galeri-item").first()).toContainText("25 Nov 2026");
  await card.getByRole("button", { name: "terlama" }).click();
  await expect(captions(client)).toHaveText([...terbaru].reverse());
  await expect(card.getByTestId("galeri-item").first()).toContainText("15 Okt 2026");

  // Video bisa diputar & digeser: server melayani Range (206).
  const src = await card.locator("video").getAttribute("src");
  const range = await client.evaluate(async (u) => {
    const r = await fetch(u, { headers: { Range: "bytes=0-99" } });
    return {
      status: r.status,
      range: r.headers.get("content-range"),
      len: (await r.arrayBuffer()).byteLength,
    };
  }, src!);
  expect(range.status).toBe(206);
  expect(range.range).toMatch(/^bytes 0-99\/\d+$/);
  expect(range.len).toBe(100);
  await client.context().close();
});

test("log aktivitas: mencatat siapa, apa, kapan per proyek — tidak tampil di /pantau", async ({
  page,
  browser,
}) => {
  page.on("dialog", (d) => d.accept());
  const judul = unique("Rumah Log");
  await newProject(page, judul, "Pak Log", "0812-9999-0000");
  await page.getByLabel("Nilai kontrak (Rp)").fill("100000000");
  const kode = await saveAndGetKode(page, judul);
  const row = page.locator("main li").filter({ hasText: judul });

  // Perubahan oleh akun bersama: progres, termin, dokumen, media, laporan.
  await row.getByRole("button", { name: "Ubah", exact: true }).click();
  await page.getByRole("button", { name: "Tambah pekerjaan" }).click();
  await page.getByLabel("Nama pekerjaan 1").fill("Struktur");
  await page.getByRole("button", { name: "Tambah sub-pekerjaan" }).click();
  await page.getByLabel("Sub 1.1", { exact: true }).fill("Pondasi");
  await page.getByLabel("Selesai sub 1.1").check();
  await page.getByRole("button", { name: "Hitung dari skema termin" }).click();
  await page
    .locator('input[type=file][accept^="application/pdf"]')
    .setInputFiles({ name: "RAB Uji.pdf", mimeType: "application/pdf", buffer: TINY_PDF });
  await expect(page.getByLabel("Nama dokumen 1")).toHaveValue("RAB Uji");
  await galeriInput(page).setInputFiles(FIXTURES + "foto-exif.jpg");
  await expect(page.getByTestId("galeri-item")).toHaveCount(1, { timeout: 20_000 });
  await page.getByRole("button", { name: "Tambah laporan" }).click();
  await page.getByLabel("Judul laporan 1").fill("Minggu 1");
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(row).toContainText("100,00%");

  // Perubahan termin oleh akun lain (Project Manager).
  const pmUser = `uji.log.${Date.now().toString(36).slice(-5)}`;
  await page.getByRole("tab", { name: "Akun" }).click();
  await page.getByRole("button", { name: "Akun baru" }).click();
  const form = page.locator("form").filter({ hasText: "Simpan akun" });
  await form.getByLabel("Nama lengkap").fill("Rudi PM");
  await form.getByLabel("Nama pengguna").fill(pmUser);
  await form.getByLabel("Jabatan").selectOption("pm");
  await form.getByLabel("Kata sandi awal").fill("sandi-uji-log-2026");
  await form.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page.locator("main li").filter({ hasText: pmUser })).toBeVisible();

  const pm = await (await browser.newContext()).newPage();
  pm.on("dialog", (d) => d.accept());
  await pm.goto("/admin");
  await pm.fill("#admin-username", pmUser);
  await pm.fill("#admin-password", "sandi-uji-log-2026");
  await pm.click("button[type=submit]");
  const pmRow = pm.locator("main li").filter({ hasText: judul });
  await pmRow.getByRole("button", { name: "Ubah", exact: true }).click();
  await pm.getByLabel("Status termin 1").selectOption("lunas");
  await pm.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(pmRow).toBeVisible();

  // Ganti kode akses (dicatat juga).
  await pmRow.getByRole("button", { name: `Ganti kode akses ${judul}` }).click();
  await expect(pmRow.locator("span.font-mono.tracking-wider")).not.toHaveText(kode);

  // Log di editor admin.
  await pmRow.getByRole("button", { name: "Ubah", exact: true }).click();
  const log = pm.getByRole("list", { name: "Log aktivitas proyek" });
  const entry = (aksi: string) =>
    log.locator("li").filter({ has: pm.getByText(aksi, { exact: true }) });
  await expect(entry("Proyek dibuat")).toContainText(`Proyek "${judul}" dibuat untuk Pak Log.`);
  await expect(entry("Proyek dibuat")).toContainText("Akun bersama");
  await expect(entry("Progres")).toContainText("Progres 0,00% → 100,00%.");
  await expect(entry("Dokumen")).toContainText("Mengunggah dokumen RAB Uji.");
  await expect(entry("Unggah media")).toContainText("Mengunggah 1 foto: foto-exif.jpg.");
  await expect(entry("Laporan progres")).toContainText('Menambah laporan "Minggu 1".');
  const lunas = entry("Termin").filter({ hasText: "→ Lunas" });
  await expect(lunas).toContainText("Rudi PM");
  await expect(lunas).toContainText("Project Manager");
  await expect(entry("Termin").filter({ hasText: "tambah" })).toContainText("Akun bersama");
  await expect(entry("Kode akses")).toContainText("Rudi PM");
  // Terbaru di atas.
  await expect(log.locator("li").first()).toContainText("Kode akses");
  await pm.context().close();

  // Klien tidak melihat log.
  await page.reload();
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  const fresh = (
    await page
      .locator("main li")
      .filter({ hasText: judul })
      .locator("span.font-mono.tracking-wider")
      .innerText()
  ).trim();
  expect(fresh).not.toBe(kode);
  const client = await (await browser.newContext()).newPage();
  await client.goto("/pantau");
  await client.fill("#kode", fresh);
  await client.fill("#wa4", "0000");
  await client.click("button[type=submit]");
  await expect(client.getByTestId("progres-proyek")).toHaveText("100,00%");
  const html = await client.content();
  expect(html).not.toContain("Log aktivitas");
  expect(html).not.toContain("Rudi PM");
  expect(html).not.toContain("actorNama");
  await client.context().close();
});

test("foto laporan lama (sebelum galeri) otomatis masuk galeri dengan tanggal laporan", async ({
  browser,
}) => {
  const { mkdir, readFile, writeFile } = await import("node:fs/promises");
  const file = ".data-test/client-projects.json";
  const now = new Date().toISOString();
  const legacy = {
    id: `galeri-lama-${Date.now()}`,
    kode: "GLRY-AB23",
    createdAt: now,
    updatedAt: now,
    namaKlien: "Bu Arsip",
    waKlien: "081211112222",
    judul: unique("Proyek Arsip"),
    lokasi: "",
    mulai: "",
    target: "",
    nilaiKontrak: 0,
    progres: 10,
    status: "berjalan",
    tahapan: [],
    termin: [],
    laporan: [
      {
        id: "l1",
        tanggal: "2026-09-12",
        judul: "Minggu 1",
        catatan: "",
        foto: ["aaaaaaaaaaaaaaaaaaaaaaaa.webp", "bbbbbbbbbbbbbbbbbbbbbbbb.webp"],
      },
    ],
    dokumen: [],
    aktif: true,
  };
  const all = JSON.parse(await readFile(file, "utf8").catch(() => "[]")) as unknown[];
  await mkdir(".data-test", { recursive: true });
  await writeFile(file, JSON.stringify([...all, legacy], null, 2));

  const client = await (await browser.newContext()).newPage();
  await client.goto("/pantau");
  await client.fill("#kode", "GLRY-AB23");
  await client.fill("#wa4", "2222");
  await client.click("button[type=submit]");
  const card = client.locator("section").filter({ hasText: "Galeri dokumentasi" });
  await expect(card.getByTestId("galeri-counter")).toHaveText("2 item · 2 foto · 0 video");
  await expect(card.getByTestId("galeri-item").first()).toContainText("12 Sep 2026");
  await client.context().close();
});

test("upload galeri menolak video palsu & video di scope publik", async ({ page }) => {
  await loginAdmin(page);
  const status = (scope: string, body: string, type: string) =>
    page.evaluate(
      async ([sc, b, t]) => {
        const fd = new FormData();
        fd.append("scope", sc!);
        fd.append("file", new File([b!], "x", { type: t! }));
        return (await fetch("/api/admin/upload", { method: "POST", body: fd })).status;
      },
      [scope, body, type],
    );
  // Isi bukan video walau berlabel video/mp4.
  expect(await status("private", "bukan video sama sekali", "video/mp4")).toBe(415);
  // Video hanya untuk galeri privat proyek.
  expect(await status("public", "\0\0\0\x18ftypisom", "video/mp4")).toBe(415);
  expect(await status("private", "\0\0\0\x18ftypisom", "video/mp4")).toBe(200);
});
