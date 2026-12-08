// ─── Hebrew is the main language (#60) ────────────────────────
// A visitor with no language cookie (a new visitor, or Google) gets
// the Hebrew page and Hebrew meta tags, with the language picker on top.
import { test, expect } from "./fixtures";
import { translations } from "../src/translations/index.js";

test("no language cookie: Hebrew page, Hebrew meta tags, picker shown", async ({ page, isMobile }) => {
  test.skip(isMobile, "same at every screen size");
  await page.context().clearCookies({ name: "language" });
  await page.addInitScript(() => localStorage.removeItem("language"));
  const seo = translations.hebrew.seo;

  await page.goto("/art");
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page).toHaveTitle(`${seo.art.title} | ${seo.siteName}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", seo.art.description);
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "he_IL");
  await expect(page.locator(".select-language")).toBeVisible();
});

test("English choice: English meta tags", async ({ page, isMobile }) => {
  test.skip(isMobile, "same at every screen size");
  const seo = translations.english.seo;
  await page.goto("/art");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(`${seo.art.title} | ${seo.siteName}`);
});
