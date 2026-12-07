// ─── Reduced motion and right-to-left arrows ──────────────────
import { test, expect } from "./fixtures";

test.describe("device asks for reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the hero video stays still and animations are off", async ({ page }) => {
    await page.goto("/");
    const video = page.locator(".hero__video");
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(true);
    const duration = await page.locator(".skip-link").evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(parseFloat(duration)).toBeLessThan(0.01);
  });
});

test.describe("Hebrew gallery", () => {
  test.use({ language: "Hebrew" });

  test("'previous' arrow is on the right", async ({ page }) => {
    // find a product with several photos (only those have arrows)
    await page.goto("/fashion");
    const hrefs = await page.locator("a.card").evaluateAll((as) => as.slice(0, 12).map((a) => a.getAttribute("href")));
    // .first(): while a page streams in, Next.js can briefly hold two copies
    const prev = page.locator(".item-page__arrow--prev").first();
    const next = page.locator(".item-page__arrow--next").first();
    for (const href of hrefs) {
      await page.goto(href, { waitUntil: "load" });
      await page.locator(".item-page__name").first().waitFor();
      if (await prev.count()) break;
    }
    test.skip((await prev.count()) === 0, "no product with several photos among the first 12");
    const prevBox = await prev.boundingBox();
    const nextBox = await next.boundingBox();
    expect(prevBox.x).toBeGreaterThan(nextBox.x);
  });
});
