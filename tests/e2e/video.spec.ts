import { expect, test } from "@playwright/test";

import { FIXTURES, loginAdmin, unique } from "./helpers";

test("video galeri proyek tampil sebagai pemutar video di halaman detail", async ({
  page,
  browser,
}) => {
  const title = unique("Proyek Video Uji");
  await loginAdmin(page);

  await page.getByRole("tab", { name: "Portofolio" }).click();
  await page.getByRole("button", { name: "Tambah proyek" }).click();
  await page.getByLabel("Judul proyek").fill(title);
  await page.getByLabel("Kota / lokasi").fill("Malang");
  const files = page.locator("input[type=file]");
  // Grup unggah: 0 = sebelum, 1 = sesudah, 2 = galeri (video hanya boleh di galeri).
  await files.nth(1).setInputFiles(FIXTURES + "foto-1.webp");
  await files.nth(2).setInputFiles(FIXTURES + "video-1.mp4");
  await expect(page.locator('video[src^="/media/"]')).toHaveCount(1, { timeout: 20_000 });
  await page.getByLabel("Tampilkan di website").check();
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.getByText(title)).toBeVisible();

  const pub = await (await browser.newContext()).newPage();
  await pub.goto("/portofolio", { waitUntil: "networkidle" });
  const card = pub.getByRole("link", { name: new RegExp(title) });
  await expect(card).toBeVisible();
  await card.click();
  await expect(pub.locator("h1")).toHaveText(title, { ignoreCase: true });
  const video = pub.locator("video");
  await expect(video).toHaveCount(1);
  await expect(video).toHaveAttribute("src", /\/media\//);
  expect(await video.evaluate((el) => (el as HTMLVideoElement).controls)).toBe(true);
});

test("proyek yang sampulnya video tampil sebagai video di kartu portofolio", async ({
  page,
  browser,
}) => {
  const title = unique("Proyek Sampul Video");
  await loginAdmin(page);

  await page.getByRole("tab", { name: "Portofolio" }).click();
  await page.getByRole("button", { name: "Tambah proyek" }).click();
  await page.getByLabel("Judul proyek").fill(title);
  await page.getByLabel("Kota / lokasi").fill("Sidoarjo");
  const files = page.locator("input[type=file]");
  await files.nth(2).setInputFiles(FIXTURES + "video-1.mp4");
  await expect(page.locator('video[src^="/media/"]')).toHaveCount(1, { timeout: 20_000 });
  await page.getByLabel("Tampilkan di website").check();
  await page.getByRole("button", { name: "Simpan proyek" }).click();
  await expect(page.getByText(title)).toBeVisible();

  const pub = await (await browser.newContext()).newPage();
  await pub.goto("/portofolio", { waitUntil: "networkidle" });
  const card = pub.getByRole("link", { name: new RegExp(title) });
  await expect(card).toBeVisible();
  await expect(card.locator("video")).toHaveCount(1);
  await expect(card.getByText("Video", { exact: true })).toBeVisible();
});
