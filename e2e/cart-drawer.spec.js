// ─── Cart drawer ──────────────────────────────────────────────
// Acts as a dialog: opening moves focus in, Escape closes it and
// focus returns to the cart icon. While closed, Tab can't reach it.
import { test, expect, LANGUAGES, openFirstProduct } from "./fixtures";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("opens as a dialog, Escape closes it, focus returns", async ({ page }) => {
      await page.goto("/");
      const dialog = page.locator(".cart-drawer[role=dialog]");
      await expect(dialog).toHaveAttribute("inert", ""); // closed: Tab can't reach it

      const cartButton = page.locator("header").getByRole("button", { name: language === "Hebrew" ? "עגלת קניות" : "Cart" });
      await cartButton.focus();
      await page.keyboard.press("Enter");

      await expect(dialog).not.toHaveAttribute("inert");
      await expect(dialog).toHaveAccessibleName(language === "Hebrew" ? "עגלת קניות" : "Shopping Cart");
      await expect(dialog.locator(".cart-drawer__close")).toBeFocused();

      await page.keyboard.press("Escape");
      await expect(dialog).toHaveAttribute("inert", "");
      await expect(cartButton).toBeFocused();
    });

    test("quantity buttons are big enough to tap", async ({ page }) => {
      await openFirstProduct(page);
      for (const group of await page.locator(".item-page__option-buttons").all()) {
        await group.locator("button:not([disabled])").first().click();
      }
      await page.locator(".item-page__cta").click();
      const plus = page.locator(".cart-drawer__quantity button").last();
      await expect(plus).toBeVisible({ timeout: 15_000 });
      const box = await plus.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(32);
      expect(box.height).toBeGreaterThanOrEqual(32);
    });
  });
}
