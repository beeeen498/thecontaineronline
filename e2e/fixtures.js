// ─── Shared test setup ────────────────────────────────────────
// `language` option: sets the language cookie before the page loads,
// so the first-visit language picker doesn't cover the page.
// Use: test.use({ language: "Hebrew" })
import { test as base, expect } from "@playwright/test";

export const LANGUAGES = ["English", "Hebrew"];

export const test = base.extend({
  language: ["English", { option: true }],
  context: async ({ context, baseURL, language }, provide) => {
    // Vercel preview links are private: send the bypass secret, but only
    // to the preview itself (see playwright.config.mjs).
    const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    if (secret && baseURL.includes(".vercel.app")) {
      await context.route(`${new URL(baseURL).origin}/**`, (route) =>
        route.continue({
          headers: { ...route.request().headers(), "x-vercel-protection-bypass": secret, "x-vercel-set-bypass-cookie": "true" },
        }),
      );
    }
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

// HTTP requests without a page (sitemap, API routes). Opens the home
// page first so that, on a Vercel preview, the bypass cookie is set;
// page.request shares the page's cookies.
export async function apiRequest(page) {
  await page.goto("/");
  return page.request;
}

// First in-stock product page linked from the fashion store.
export async function openFirstProduct(page) {
  await page.goto("/fashion");
  const card = page.locator(".card").filter({ hasNot: page.locator(".card__sold-out") }).first();
  await card.click();
  await page.waitForURL(/\/item\//);
}
