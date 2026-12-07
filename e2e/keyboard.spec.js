// ─── Keyboard access ──────────────────────────────────────────
// Skip link first, product cards are real links, current page marked.
import { test, expect, LANGUAGES } from "./fixtures";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("first Tab shows 'Skip to content', which jumps to the page", async ({ page, isMobile }) => {
      test.skip(isMobile, "keyboard test, desktop only");
      await page.goto("/");
      await page.keyboard.press("Tab");
      const skip = page.locator(".skip-link");
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(page.locator("#main-content")).toBeFocused();
    });

    test("product cards are links (open in a new tab, keyboard)", async ({ page }) => {
      await page.goto("/fashion");
      const card = page.locator("a.card").first();
      await expect(card).toHaveAttribute("href", /^\/item\//);
      await card.focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(/\/item\//);
    });

    test("current page is marked in the menu", async ({ page, isMobile }) => {
      test.skip(isMobile, "desktop menu");
      await page.goto("/fashion");
      await expect(page.locator(".nav a[aria-current=page]")).toHaveAttribute("href", "/fashion");
    });

    test("only one main landmark per page", async ({ page }) => {
      for (const path of ["/", "/checkout", "/account/login"]) {
        await page.goto(path);
        await expect(page.locator("main")).toHaveCount(1);
      }
    });
  });
}
