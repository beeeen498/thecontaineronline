// ─── Share picture (#58) ──────────────────────────────────────
// Links shared on WhatsApp / Facebook show the logo picture, and the
// picture really loads (1200×630, src/app/opengraph-image.jpg).
import { test, expect } from "./fixtures";

test("the home page offers a share picture that loads", async ({ page, isMobile }) => {
  test.skip(isMobile, "same picture at every screen size");
  await page.goto("/");
  const meta = page.locator('meta[property="og:image"]');
  await expect(meta).toHaveCount(1);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
  // The address always names the live domain; load it from the site under test
  const { pathname, search } = new URL(await meta.getAttribute("content"));
  const res = await page.request.get(pathname + search);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/jpeg");
});
