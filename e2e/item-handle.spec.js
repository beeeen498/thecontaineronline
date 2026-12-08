// ─── Product address check (#27) ──────────────────────────────
// Junk /item/ addresses show "not found", marked noindex for Google;
// real ones still open. (The status is 200: the product page's loading
// screen starts the response first. Next.js docs: loading.js, Status codes.)
import { test, expect, openFirstProduct } from "./fixtures";

test("junk product addresses are not found, real ones open", async ({ page, isMobile }) => {
  test.skip(isMobile, "same at every screen size");
  await page.goto("/item/" + encodeURIComponent("vase<script>"));
  await expect(page.locator(".not-found__code")).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
  await openFirstProduct(page);
  await expect(page.locator(".item-page__name")).toBeVisible();
});
