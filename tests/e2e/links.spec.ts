import { expect, test } from "@playwright/test";

test.describe("halaman /links", () => {
  test("tampil dengan tombol WhatsApp & ikon sosmed lengkap", async ({ page }) => {
    const res = await page.goto("/links", { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText("Nandara Build");

    const main = page.locator("main");
    const wa = main.getByRole("link", { name: "Konsultasi Gratis" });
    await expect(wa).toBeVisible();
    await expect(wa).toHaveAttribute("href", /wa\.me\/6285194189182/);

    await expect(main.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      /wa\.me\/6285194189182/,
    );
    await expect(main.getByRole("link", { name: /Instagram/ })).toHaveAttribute(
      "href",
      "https://instagram.com/nandara_build",
    );
    await expect(main.getByRole("link", { name: /TikTok/ })).toHaveAttribute(
      "href",
      "https://www.tiktok.com/@nandara_build",
    );

    await expect(main.getByRole("link", { name: "Lihat Portofolio" })).toHaveAttribute(
      "href",
      "/portofolio",
    );
    await expect(main.getByRole("link", { name: "Pantau Proyek Saya" })).toHaveAttribute(
      "href",
      "/pantau",
    );
  });

  test("tidak scroll ke samping di HP", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/links", { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
