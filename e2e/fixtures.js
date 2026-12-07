// ─── Shared test setup ────────────────────────────────────────
// `language` option: sets the language cookie before the page loads,
// so the first-visit language picker doesn't cover the page.
// Use: test.use({ language: "Hebrew" })
import { test as base, expect } from "@playwright/test";

export const LANGUAGES = ["English", "Hebrew"];

export const test = base.extend({
  language: ["English", { option: true }],
  context: async ({ context, baseURL, language }, provide) => {
    await context.addCookies([{ name: "language", value: language, url: baseURL }]);
    // The cookie banner sits over the page bottom; treat it as answered.
    await context.addInitScript(() => {
      try {
        localStorage.setItem("cookie-consent", "declined");
      } catch {}
    });
    await provide(context); // Playwright's `use`; renamed so React's hook lint rule doesn't misfire
  },
});

export { expect };

// First in-stock product page linked from the fashion store.
export async function openFirstProduct(page) {
  await page.goto("/fashion");
  const card = page.locator(".card").filter({ hasNot: page.locator(".card__sold-out") }).first();
  await card.click();
  await page.waitForURL(/\/item\//);
}
