// ─── Menus, filters and the product gallery with a keyboard ───
import { test, expect, LANGUAGES, openFirstProduct } from "./fixtures";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("phone menu: button says open/closed, hidden menu can't be tabbed to, Escape closes", async ({ page, isMobile }) => {
      test.skip(!isMobile, "phone menu");
      await page.goto("/");
      const toggle = page.locator(".header__icon-btn--hamburger");
      const menu = page.locator("#mobile-menu");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(menu).toHaveAttribute("inert", "");

      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(menu).not.toHaveAttribute("inert");

      await page.keyboard.press("Escape");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
    });

    test("store filter headers are buttons that say open/closed", async ({ page, isMobile }) => {
      test.skip(isMobile, "sidebar filters (desktop)");
      await page.goto("/fashion");
      const header = page.locator(".store-filters__accordion-header").first();
      await expect(header).toHaveAttribute("aria-expanded", "false");
      await header.focus();
      await page.keyboard.press("Enter");
      await expect(header).toHaveAttribute("aria-expanded", "true");
    });

    test("product image opens with the keyboard; Escape closes, focus returns", async ({ page, isMobile }) => {
      test.skip(isMobile, "keyboard test, desktop only");
      await openFirstProduct(page);
      const zoom = page.locator(".item-page__zoom");
      await zoom.focus();
      await page.keyboard.press("Enter");
      const lightbox = page.locator(".image-popup[role=dialog]");
      await expect(lightbox).toBeVisible();
      await expect(lightbox.locator(".image-popup__close")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(lightbox).toHaveCount(0);
      await expect(zoom).toBeFocused();
    });
  });
}
