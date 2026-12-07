// ─── Main shopping flow ───────────────────────────────────────
// Store → product → add to cart → cart drawer → checkout form.
// Stops before payment: nothing is sent to Hyp.
import { test, expect, openFirstProduct } from "./fixtures";

test("a shopper can add a product and reach the checkout form", async ({ page }) => {
  await openFirstProduct(page);
  // Pick the first available option in each group (size, colour…), if any.
  for (const group of await page.locator(".item-page__option-buttons").all()) {
    await group.locator("button:not([disabled])").first().click();
  }
  await page.locator(".item-page__cta").click();

  const drawer = page.locator(".cart-drawer");
  await expect(drawer.locator(".cart-drawer__item").first()).toBeVisible({ timeout: 15_000 });

  await drawer.locator(".cart-drawer__checkout").click();
  await page.waitForURL(/\/checkout$/);
  await expect(page.locator("form")).toBeVisible();
});
