// ─── Sitemap lists the products ───────────────────────────────
import { test, expect } from "./fixtures";

test("sitemap.xml lists pages and product pages", async ({ request, isMobile }) => {
  test.skip(isMobile, "same response at every screen size");
  const res = await request.get("/sitemap.xml");
  expect(res.ok()).toBe(true);
  const xml = await res.text();
  expect(xml).toContain("https://thecontaineronline.com/fashion");
  expect(xml).toMatch(/https:\/\/thecontaineronline\.com\/item\/[^<]+/);
});
