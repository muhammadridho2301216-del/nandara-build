import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

import { expect, test, type Browser, type Page } from "@playwright/test";

import { WS_LABEL, WORKSPACE_ACCESS } from "../../src/lib/workspace";
import type { Role } from "../../src/lib/roles";
import { FIXTURES, loginAdmin, unique } from "./helpers";

/** Workspace gabungan FR-W9–W14 + matriks akses 19.3. Berurutan: data disiapkan di tes pertama. */
test.describe.configure({ mode: "serial" });

const PASSWORD = "sandi-workspace-2026";
const suffix = Date.now().toString(36).slice(-5);
const userOf = (role: Role) => `ws.${role.replace("_", "-")}.${suffix}`;
const PM_NAMA = `PM Uji ${suffix}`;
const P = unique("WS");
const nama = {
  hijau: `${P} Hijau`,
  kuning: `${P} Kuning`,
  merah: `${P} Merah`,
  lewat: `${P} Lewat`,
  tanpa: `${P} Tanpa Jadwal`,
  selesai: `${P} Selesai`,
};
const FOTO_AKTIF = `${"a1".repeat(12)}.webp`;
const FOTO_ARSIP = `${"b2".repeat(12)}.webp`;
const DOK_ARSIP = `${"c3".repeat(12)}.webp`;

const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

async function createUser(page: Page, role: Role, nm: string) {
  await page.getByRole("button", { name: "Akun baru" }).click();
  const form = page.locator("form").filter({ hasText: "Simpan akun" });
  await form.getByLabel("Nama lengkap").fill(nm);
  await form.getByLabel("Nama pengguna").fill(userOf(role));
  await form.getByLabel("Jabatan").selectOption(role);
  await form.getByLabel("Kata sandi awal").fill(PASSWORD);
  await form.getByRole("button", { name: "Simpan akun" }).click();
  await expect(page.locator("main li").filter({ hasText: userOf(role) })).toBeVisible();
}

async function as(browser: Browser, role: Role) {
  const page = await (await browser.newContext()).newPage();
  page.on("dialog", (d) => d.accept());
  await page.goto("/admin");
  await page.fill("#admin-username", userOf(role));
  await page.fill("#admin-password", PASSWORD);
  await page.click("button[type=submit]");
  await expect(page.getByRole("tablist", { name: "Menu admin" })).toBeVisible();
  return page;
}

async function openWorkspace(page: Page) {
  await page.getByRole("tab", { name: "Workspace" }).click();
  await expect(page.getByRole("heading", { name: "Workspace", level: 1 })).toBeVisible();
}

const panelHeadings = (page: Page) => page.locator("section[data-testid^='ws-'] > h2");
const status = (page: Page, url: string) =>
  page.evaluate(async (u) => (await fetch(u, { cache: "no-store" })).status, url);

function project(judul: string, extra: Record<string, unknown>) {
  const now = new Date().toISOString();
  return {
    id: `ws-${judul.replace(/\W+/g, "-").toLowerCase()}`,
    kode: "",
    createdAt: now,
    updatedAt: now,
    namaKlien: `Klien ${judul}`,
    waKlien: "081200001111",
    judul,
    lokasi: "Malang",
    mulai: day(-50),
    target: day(50),
    nilaiKontrak: 300_000_000,
    status: "berjalan",
    tahapan: [],
    termin: [],
    laporan: [],
    galeri: [],
    dokumen: [],
    aktif: true,
    tim: "",
    pmId: "",
    ...extra,
  };
}

test("persiapan: akun tiap jabatan & proyek uji", async ({ page }) => {
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Akun" }).click();
  for (const role of ["owner", "direktur", "keuangan", "marketing", "konten", "admin_web"] as const)
    await createUser(page, role, `Uji ${role} ${suffix}`);
  await createUser(page, "pm", PM_NAMA);

  const users = JSON.parse(await readFile(".data-test/admin-users.json", "utf8")) as {
    id: string;
    username: string;
  }[];
  const pmId = users.find((u) => u.username === userOf("pm"))!.id;

  await mkdir(".data-test/private", { recursive: true });
  for (const f of [FOTO_AKTIF, FOTO_ARSIP, DOK_ARSIP])
    await copyFile(FIXTURES + "foto-1.webp", `.data-test/private/${f}`);

  const tahapan = [
    { nama: "Struktur", status: "selesai", tanggal: "" },
    { nama: "Atap", status: "berjalan", tanggal: "" },
  ];
  const projects = [
    project(nama.hijau, {
      kode: "WSPK-AB23",
      progres: 48,
      tim: "Tim Slamet",
      pmId,
      tahapan,
      termin: [{ label: "DP Hijau", nominal: 100_000_000, status: "lunas", tanggal: day(-60) }],
      galeri: [{ id: FOTO_AKTIF, nama: "progres.webp", tanggal: day(0), jenis: "foto" }],
    }),
    project(nama.kuning, {
      progres: 38,
      tim: "Tim Slamet",
      pmId,
      termin: [{ label: "Termin Kuning", nominal: 50_000_000, status: "ditagih", tanggal: day(5) }],
    }),
    project(nama.merah, {
      progres: 10,
      tim: "Tim Joko",
      pmId,
      termin: [{ label: "Termin Merah", nominal: 75_000_000, status: "belum", tanggal: day(-10) }],
    }),
    project(nama.lewat, {
      progres: 90,
      mulai: day(-100),
      target: day(-3),
      termin: [{ label: "Termin Lewat", nominal: 25_000_000, status: "belum", tanggal: day(30) }],
    }),
    project(nama.tanpa, { progres: 20, mulai: "", target: "" }),
    project(nama.selesai, {
      progres: 100,
      status: "selesai",
      mulai: day(-200),
      target: day(-20),
      galeri: [{ id: FOTO_ARSIP, nama: "fasad-akhir.webp", tanggal: day(-21), jenis: "foto" }],
      dokumen: [{ id: DOK_ARSIP, nama: "SPK Rahasia", jenis: "SPK", mime: "image/webp" }],
    }),
  ];
  const file = ".data-test/client-projects.json";
  const all = JSON.parse(await readFile(file, "utf8").catch(() => "[]")) as unknown[];
  await writeFile(file, JSON.stringify([...all, ...projects], null, 2));

  const logFile = ".data-test/activity-log.json";
  const log = JSON.parse(await readFile(logFile, "utf8").catch(() => "[]")) as unknown[];
  log.push({
    id: `ws-log-${suffix}`,
    createdAt: new Date().toISOString(),
    projectId: projects[0]!.id,
    projectJudul: nama.hijau,
    aksi: "ubah_progres",
    ringkasan: "Progres 40,00% → 48,00%.",
    actorNama: PM_NAMA,
    actorUsername: userOf("pm"),
    actorRole: "pm",
  });
  await writeFile(logFile, JSON.stringify(log, null, 2));

  // PM penanggung jawab terbaca di editor proyek.
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page
    .locator("main li")
    .filter({ hasText: nama.hijau })
    .getByRole("button", { name: "Ubah", exact: true })
    .click();
  await expect(page.getByLabel("Project Manager")).toHaveValue(pmId);
  await expect(page.getByLabel("Tim lapangan")).toHaveValue("Tim Slamet");
});

test("matriks akses 19.3: bagian workspace per jabatan", async ({ browser }) => {
  for (const role of ["owner", "direktur", "keuangan", "pm", "marketing", "konten"] as const) {
    const page = await as(browser, role);
    await openWorkspace(page);
    await expect(panelHeadings(page), role).toHaveText(
      WORKSPACE_ACCESS[role].map((s) => WS_LABEL[s]),
    );
    await page.context().close();
  }
  // Admin website: tidak ada tab Workspace.
  const admin = await as(browser, "admin_web");
  await expect(admin.getByRole("tab", { name: "Workspace" })).toHaveCount(0);
  await admin.context().close();

  // Klien (sesi portal) tidak punya akses admin/workspace sama sekali.
  const client = await (await browser.newContext()).newPage();
  await client.goto("/pantau");
  await client.fill("#kode", "WSPK-AB23");
  await client.fill("#wa4", "1111");
  await client.click("button[type=submit]");
  await expect(client.getByTestId("progres-proyek")).toBeVisible();
  await client.goto("/admin");
  await expect(client.locator("#admin-password")).toBeVisible();
  await expect(client.getByRole("tab", { name: "Workspace" })).toHaveCount(0);
  await client.context().close();
});

test("FR-W9/W10: proyek aktif, PM, tahapan & indikator hijau/kuning/merah", async ({ browser }) => {
  const page = await as(browser, "pm");
  await openWorkspace(page);
  const row = (n: string) => page.getByTestId("ws-proyek-item").filter({ hasText: n });
  await expect(row(nama.hijau)).toContainText("Sesuai jadwal");
  await expect(row(nama.hijau)).toContainText(`PM: ${PM_NAMA}`);
  await expect(row(nama.hijau)).toContainText("Tim Slamet");
  await expect(row(nama.hijau)).toContainText("Atap");
  await expect(row(nama.hijau)).toContainText("1/2 tahapan selesai");
  await expect(row(nama.hijau)).toContainText("48,00%");
  await expect(row(nama.hijau)).toContainText("rencana 50,00%");
  await expect(row(nama.kuning)).toContainText("Perlu perhatian (-12,00 poin)");
  await expect(row(nama.merah)).toContainText("Terlambat (-40,00 poin)");
  await expect(row(nama.lewat)).toContainText("Lewat target 3 hari");
  await expect(row(nama.tanpa)).toContainText("Jadwal belum diisi");
  await expect(page.getByTestId("ws-proyek-item").filter({ hasText: nama.selesai })).toHaveCount(0);
  // Yang paling perlu perhatian di atas.
  const order = await page.getByTestId("ws-proyek-item").allInnerTexts();
  const idx = (n: string) => order.findIndex((t) => t.includes(n));
  expect(idx(nama.merah)).toBeLessThan(idx(nama.kuning));
  expect(idx(nama.kuning)).toBeLessThan(idx(nama.hijau));
  await page.context().close();
});

test("FR-W11: termin jatuh tempo & menunggak untuk Keuangan", async ({ browser }) => {
  const page = await as(browser, "keuangan");
  await openWorkspace(page);
  for (const k of ["masuk", "jatuh_tempo", "menunggak", "belum"])
    await expect(page.getByTestId(`ws-termin-${k}`)).toBeVisible();
  const item = (label: string) => page.getByTestId("ws-termin-item").filter({ hasText: label });
  await expect(item("Termin Merah")).toContainText("Menunggak 10 hari");
  await expect(item("Termin Merah")).toContainText("Rp 75.000.000");
  await expect(item("Termin Kuning")).toContainText("Jatuh tempo");
  await expect(item("DP Hijau")).toHaveCount(0); // sudah lunas
  await expect(item("Termin Lewat")).toHaveCount(0); // belum jatuh tempo
  const merah = page.getByRole("row").filter({ hasText: nama.merah });
  await expect(merah).toContainText("Rp 75.000.000");
  // Keuangan hanya melihat termin: tidak ada progres/foto/arsip.
  const html = await page.content();
  expect(html).not.toContain("rencana 50,00%");
  expect(html).not.toContain(FOTO_AKTIF);
  expect(html).not.toContain("fasad-akhir");
  await page.context().close();
});

test("FR-W12 & FR-W13: kalender beban tim dan feed update (Owner)", async ({ browser }) => {
  const page = await as(browser, "owner");
  await openWorkspace(page);
  await expect(page.getByTestId("ws-kalender-item").filter({ hasText: nama.hijau })).toBeVisible();
  await expect(page.getByTestId("ws-tim-item").filter({ hasText: "Tim Slamet" })).toContainText(
    "2 proyek",
  );
  await expect(page.getByTestId("ws-tim-item").filter({ hasText: "Tim Joko" })).toContainText(
    "1 proyek",
  );
  await expect(
    page.getByTestId("ws-kalender").locator("li").filter({ hasText: PM_NAMA }).last(),
  ).toContainText("3 proyek");

  const feed = page.getByTestId("ws-feed");
  await expect(feed.getByRole("img", { name: `Foto ${nama.hijau}` })).toBeVisible();
  await expect(
    feed.getByTestId("ws-feed-item").filter({ hasText: "Progres 40,00% → 48,00%." }),
  ).toContainText(nama.hijau);
  await page.context().close();
});

test("FR-W14: arsip internal, izin tertulis Direktur, akses bahan terbatas", async ({
  browser,
  page,
}) => {
  // Marketing: arsip saja, read-only, tanpa nama klien & angka keuangan.
  const mk = await as(browser, "marketing");
  await openWorkspace(mk);
  const arsip = mk.getByTestId("ws-arsip-item").filter({ hasText: nama.selesai });
  await expect(arsip).toContainText("1 foto · 0 video · 0 panorama 360°");
  await expect(arsip).toContainText("Belum ada izin tayang publik");
  await expect(mk.getByTestId("ws-arsip-aturan")).toContainText("izin tertulis Direktur");
  await expect(arsip).not.toContainText(`Klien ${nama.selesai}`);
  await expect(arsip.getByRole("button")).toHaveCount(0);
  expect(await mk.content()).not.toContain(nama.merah);
  // Bahan arsip (foto proyek selesai) boleh; foto proyek berjalan & dokumen proyek selesai tidak.
  expect(await status(mk, `/api/portal/file/${FOTO_ARSIP}`)).toBe(200);
  expect(await status(mk, `/api/portal/file/${FOTO_AKTIF}`)).toBe(403);
  expect(await status(mk, `/api/portal/file/${DOK_ARSIP}`)).toBe(403);
  await mk.context().close();

  // Admin website: tidak termasuk.
  const aw = await as(browser, "admin_web");
  expect(await status(aw, `/api/portal/file/${FOTO_ARSIP}`)).toBe(403);
  await aw.context().close();

  // Direktur mencatat izin tertulis.
  const dir = await as(browser, "direktur");
  await openWorkspace(dir);
  const item = dir.getByTestId("ws-arsip-item").filter({ hasText: nama.selesai });
  await expect(item).toContainText(`Klien ${nama.selesai}`);
  await item.getByRole("button", { name: "Catat izin tertulis Direktur" }).click();
  await item.getByLabel("Tanggal surat izin").fill(day(-1));
  await item.getByLabel("Nomor / keterangan surat").fill("Surat izin No. 012/NB/XI/2026");
  await item.getByRole("button", { name: "Simpan" }).click();
  await expect(item).toContainText("Izin tertulis Direktur");
  await expect(item).toContainText("Surat izin No. 012/NB/XI/2026");
  await dir.context().close();

  // Owner melihat status izin, tapi tidak bisa mengubahnya; Sosmed juga melihat statusnya.
  const owner = await as(browser, "owner");
  await openWorkspace(owner);
  const oItem = owner.getByTestId("ws-arsip-item").filter({ hasText: nama.selesai });
  await expect(oItem).toContainText("Izin tertulis Direktur");
  await expect(oItem.getByRole("button")).toHaveCount(0);
  await owner.context().close();
  const ko = await as(browser, "konten");
  await openWorkspace(ko);
  await expect(ko.getByTestId("ws-arsip-item").filter({ hasText: nama.selesai })).toContainText(
    "Izin tertulis Direktur",
  );
  await ko.context().close();

  // Izin tidak hilang saat proyek disimpan ulang dari editor.
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  const row = page.locator("main li").filter({ hasText: nama.selesai });
  await row.getByRole("button", { name: "Ubah", exact: true }).click();
  await page.getByLabel("Lokasi").fill("Malang Kota");
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(row).toBeVisible();
  const saved = (
    JSON.parse(await readFile(".data-test/client-projects.json", "utf8")) as {
      judul: string;
      izinTayang?: { catatan: string } | null;
    }[]
  ).find((p) => p.judul === nama.selesai)!;
  expect((saved as { lokasi?: string }).lokasi).toBe("Malang Kota");
  expect(saved.izinTayang?.catatan).toBe("Surat izin No. 012/NB/XI/2026");
});
