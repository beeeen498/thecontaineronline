// ─── Sitemap lists the products ───────────────────────────────
import { test, expect, apiRequest } from "./fixtures";

test("sitemap.xml lists pages and product pages", async ({ page, isMobile }) => {
  test.skip(isMobile, "same response at every screen size");
  const request = await apiRequest(page);
  const res = await request.get("/sitemap.xml");
  expect(res.ok()).toBe(true);
  const xml = await res.text();
  expect(xml).toContain("https://thecontaineronline.com/fashion");
  expect(xml).toMatch(/https:\/\/thecontaineronline\.com\/item\/[^<]+/);
});
