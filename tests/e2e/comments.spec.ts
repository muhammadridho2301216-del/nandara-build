import { readFile } from "node:fs/promises";

import { expect, test, type Browser, type Page } from "@playwright/test";

import { FIXTURES, TINY_PDF, loginAdmin, unique } from "./helpers";

/** FR-W4 — komentar per foto/media. Berurutan: proyek dibuat di tes pertama. */
test.describe.configure({ mode: "serial" });

type Stored = { id: string; judul: string; kode: string; galeri: { id: string; nama: string }[] };

const A = { judul: unique("Rumah Komentar A"), wa: "0812-1212-1111", wa4: "1111" };
const B = { judul: unique("Rumah Komentar B"), wa: "0812-3434-2222", wa4: "2222" };
let projA: Stored;
let projB: Stored;

async function stored(judul: string): Promise<Stored> {
  const all = JSON.parse(await readFile(".data-test/client-projects.json", "utf8")) as Stored[];
  return all.find((p) => p.judul === judul)!;
}

async function createProject(page: Page, p: typeof A, foto: string) {
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page.getByRole("button", { name: "Proyek berjalan baru" }).click();
  await page.getByLabel("Judul proyek").fill(p.judul);
  await page.getByLabel("Nama klien").fill(p === A ? "Bu Ani" : "Pak Budi");
  await page.getByLabel("No. WhatsApp klien").fill(p.wa);
  await page.getByLabel("Tambah foto atau video galeri").setInputFiles(FIXTURES + foto);
  await expect(page.getByTestId("galeri-item")).toHaveCount(1, { timeout: 20_000 });
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.locator("main li").filter({ hasText: p.judul })).toBeVisible();
}

async function clientPage(browser: Browser, p: Stored, wa4: string) {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/pantau");
  await page.fill("#kode", p.kode);
  await page.fill("#wa4", wa4);
  await page.click("button[type=submit]");
  await expect(page.getByTestId("progres-proyek")).toBeVisible();
  return page;
}

/** POST multipart dari dalam halaman (cookie sesi ikut terkirim). */
const post = (
  page: Page,
  url: string,
  fields: Record<string, string>,
  file?: { body: string | number; type: string; name: string },
) =>
  page.evaluate(
    async ([u, f, fl]) => {
      const fd = new FormData();
      for (const [k, v] of Object.entries(f)) fd.append(k, v);
      if (fl) {
        const body =
          typeof fl.body === "number"
            ? (() => {
                const b = new Uint8Array(fl.body);
                b.set([0x25, 0x50, 0x44, 0x46, 0x2d]); // "%PDF-"
                return b;
              })()
            : fl.body;
        fd.append("file", new File([body], fl.name, { type: fl.type }));
      }
      const r = await fetch(u, { method: "POST", body: fd });
      return {
        status: r.status,
        body: (await r.json().catch(() => ({}))) as Record<string, unknown>,
      };
    },
    [url, fields, file] as const,
  );

test("klien berkomentar dengan lampiran, tim membalas di thread yang sama, tercatat di log", async ({
  page,
  browser,
}) => {
  await loginAdmin(page);
  await createProject(page, A, "foto-1.webp");
  await createProject(page, B, "foto-2.webp");
  projA = await stored(A.judul);
  projB = await stored(B.judul);

  // Klien A berkomentar pada foto proyeknya, melampirkan PDF.
  const client = await clientPage(browser, projA, A.wa4);
  const card = client.locator("section").filter({ hasText: "Galeri dokumentasi" });
  await card.getByRole("button", { name: "Komentar foto-1.webp" }).click();
  const panel = client.getByRole("region", { name: "Komentar untuk foto-1.webp" });
  await panel.getByLabel("Komentar baru", { exact: true }).fill("Retak di dinding kiri ini aman?");
  await panel
    .getByLabel("Lampiran komentar baru")
    .setInputFiles({ name: "Foto retak.pdf", mimeType: "application/pdf", buffer: TINY_PDF });
  await panel.getByRole("button", { name: "Kirim komentar" }).click();
  const thread = panel.getByTestId("thread");
  await expect(thread).toHaveCount(1);
  await expect(thread).toContainText("Retak di dinding kiri ini aman?");
  await expect(thread).toContainText("Bu Ani");
  await expect(thread).toContainText("Klien");
  const attach = thread.getByRole("link", { name: "Foto retak.pdf" });
  const href = (await attach.getAttribute("href"))!;
  expect(await client.evaluate(async (u) => (await fetch(u)).status, href)).toBe(200);
  await expect(card.getByRole("button", { name: "Komentar foto-1.webp" })).toContainText("(1)");

  // Tim membalas dari admin, di thread yang sama.
  await page.reload();
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page
    .locator("main li")
    .filter({ hasText: A.judul })
    .getByRole("button", { name: "Ubah", exact: true })
    .click();
  const adminSection = page.locator("section").filter({ hasText: "Komentar media" }).last();
  const adminThread = adminSection.getByTestId("thread");
  await expect(adminThread).toContainText("Retak di dinding kiri ini aman?");
  await adminThread.getByRole("button", { name: "Balas" }).click();
  await adminThread
    .getByLabel("Balasan", { exact: true })
    .fill("Retak rambut di plester, aman. Kami tambal minggu ini.");
  await adminThread.getByRole("button", { name: "Kirim balasan" }).click();
  await expect(adminThread.getByTestId("komentar")).toHaveCount(2);

  // Klien melihat balasan di thread yang sama, lalu membalas lagi.
  await client.reload();
  await card.getByRole("button", { name: "Komentar foto-1.webp" }).click();
  await expect(thread).toHaveCount(1);
  await expect(thread.getByTestId("komentar")).toHaveCount(2);
  await expect(thread.getByTestId("komentar").nth(1)).toContainText("Tim · Akun bersama (lama)");
  await thread.getByRole("button", { name: "Balas" }).click();
  await thread.getByLabel("Balasan", { exact: true }).fill("Terima kasih!");
  await thread.getByRole("button", { name: "Kirim balasan" }).click();
  await expect(thread.getByTestId("komentar")).toHaveCount(3);
  await expect(panel.getByTestId("thread")).toHaveCount(1);
  await client.context().close();

  // Log aktivitas (FR-W8).
  await page.reload();
  await page.getByRole("tab", { name: "Proyek berjalan" }).click();
  await page
    .locator("main li")
    .filter({ hasText: A.judul })
    .getByRole("button", { name: "Ubah", exact: true })
    .click();
  const log = page.getByRole("list", { name: "Log aktivitas proyek" });
  const komentar = log.locator("li").filter({ has: page.getByText("Komentar", { exact: true }) });
  await expect(komentar).toHaveCount(3);
  await expect(komentar.nth(2)).toContainText(
    'Klien berkomentar pada foto-1.webp: "Retak di dinding kiri ini aman?" (dengan lampiran).',
  );
  await expect(komentar.nth(2)).toContainText("Bu Ani");
  await expect(komentar.nth(1)).toContainText("membalas komentar");
  await expect(komentar.nth(1)).toContainText("Akun bersama");
});

test("klien tidak bisa melihat/berkomentar pada media atau lampiran proyek orang lain", async ({
  browser,
}) => {
  const a = await clientPage(browser, projA, A.wa4);
  const commentA = (
    JSON.parse(await readFile(".data-test/media-comments.json", "utf8")) as {
      id: string;
      projectId: string;
      lampiran: { id: string } | null;
    }[]
  ).find((c) => c.projectId === projA.id && c.lampiran)!;
  await a.context().close();

  const b = await clientPage(browser, projB, B.wa4);
  const mediaA = projA.galeri[0]!.id;
  const mediaB = projB.galeri[0]!.id;

  // Berkomentar pada media proyek A → ditolak.
  const r1 = await post(b, "/api/portal/comments", { mediaId: mediaA, isi: "nyusup" });
  expect(r1.status).toBe(403);
  // Membalas thread proyek A lewat media miliknya sendiri → thread tidak ditemukan.
  const r2 = await post(b, "/api/portal/comments", {
    mediaId: mediaB,
    parentId: commentA.id,
    isi: "nyusup",
  });
  expect(r2.status).toBe(404);
  // projectId dari klien diabaikan (proyek selalu dari sesi).
  const r3 = await post(b, "/api/portal/comments", {
    mediaId: mediaA,
    projectId: projA.id,
    isi: "nyusup",
  });
  expect(r3.status).toBe(403);
  // Lampiran komentar proyek A tidak bisa dibuka.
  const fileStatus = await b.evaluate(
    async (u) => (await fetch(u)).status,
    `/api/portal/file/${commentA.lampiran!.id}`,
  );
  expect(fileStatus).toBe(403);
  // Komentar proyek A tidak ikut terkirim ke klien B.
  await b.getByRole("button", { name: "Komentar foto-2.webp" }).click();
  await expect(b.getByText("Belum ada komentar pada media ini.")).toBeVisible();
  expect(await b.content()).not.toContain("Retak di dinding");

  // Validasi lampiran (PRD Bagian 11): isi palsu & ukuran berlebih ditolak.
  const fake = await post(
    b,
    "/api/portal/comments",
    { mediaId: mediaB, isi: "x" },
    { body: "bukan pdf", type: "application/pdf", name: "a.pdf" },
  );
  expect(fake.status).toBe(415);
  const big = await post(
    b,
    "/api/portal/comments",
    { mediaId: mediaB, isi: "x" },
    { body: 16 * 1024 * 1024, type: "application/pdf", name: "besar.pdf" },
  );
  expect(big.status).toBe(413);
  // Komentar sah pada media sendiri diterima.
  const ok = await post(b, "/api/portal/comments", { mediaId: mediaB, isi: "Halo tim" });
  expect(ok.status).toBe(201);
  expect(ok.body["comment"]).not.toHaveProperty("penulisUsername");
  await b.context().close();

  // Tanpa sesi: klien maupun tim ditolak.
  const anon = await (await browser.newContext()).newPage();
  await anon.goto("/");
  expect((await post(anon, "/api/portal/comments", { mediaId: mediaA, isi: "x" })).status).toBe(
    403,
  );
  expect(
    (await post(anon, "/api/admin/comments", { projectId: projA.id, mediaId: mediaA, isi: "x" }))
      .status,
  ).toBe(401);
  await anon.context().close();
});

test("tim: hanya jabatan dengan akses ubah proyek yang bisa berkomentar", async ({
  page,
  browser,
}) => {
  const suffix = Date.now().toString(36).slice(-5);
  await loginAdmin(page);
  await page.getByRole("tab", { name: "Akun" }).click();
  for (const [role, nama] of [
    ["owner", "Ibu Owner"],
    ["pm", "Rudi PM"],
  ] as const) {
    await page.getByRole("button", { name: "Akun baru" }).click();
    const form = page.locator("form").filter({ hasText: "Simpan akun" });
    await form.getByLabel("Nama lengkap").fill(nama);
    await form.getByLabel("Nama pengguna").fill(`kom.${role}.${suffix}`);
    await form.getByLabel("Jabatan").selectOption(role);
    await form.getByLabel("Kata sandi awal").fill("sandi-komentar-2026");
    await form.getByRole("button", { name: "Simpan akun" }).click();
    await expect(
      page.locator("main li").filter({ hasText: `kom.${role}.${suffix}` }),
    ).toBeVisible();
  }
  const as = async (role: string) => {
    const p = await (await browser.newContext()).newPage();
    await p.goto("/admin");
    await p.fill("#admin-username", `kom.${role}.${suffix}`);
    await p.fill("#admin-password", "sandi-komentar-2026");
    await p.click("button[type=submit]");
    await expect(p.getByRole("tablist", { name: "Menu admin" })).toBeVisible();
    return p;
  };
  const fields = { projectId: projA.id, mediaId: projA.galeri[0]!.id, isi: "Catatan tim" };

  const owner = await as("owner");
  expect((await post(owner, "/api/admin/comments", fields)).status).toBe(403);
  // UI Owner: komentar terbaca, tanpa formulir kirim.
  await owner.getByRole("tab", { name: "Proyek berjalan" }).click();
  await owner
    .locator("main li")
    .filter({ hasText: A.judul })
    .getByRole("button", { name: "Lihat" })
    .click();
  const section = owner.locator("section").filter({ hasText: "Komentar media" }).last();
  await expect(section.getByTestId("thread")).toContainText("Retak di dinding kiri ini aman?");
  await expect(section.getByRole("button", { name: "Kirim komentar" })).toHaveCount(0);
  await owner.context().close();

  const pm = await as("pm");
  const res = await post(pm, "/api/admin/comments", fields);
  expect(res.status).toBe(201);
  expect(res.body["comment"]).toMatchObject({
    penulis: "tim",
    penulisNama: "Rudi PM",
    penulisRole: "pm",
  });
  await pm.context().close();
});
