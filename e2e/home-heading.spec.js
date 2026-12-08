// ─── Home page main heading (#56) ─────────────────────────────
// One h1 per page, in the page's language: Google and screen readers
// use it to understand the page. It's hidden on screen.
import { test, expect, LANGUAGES } from "./fixtures";
import { translations } from "../src/translations/index.js";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("the home page has one main heading", async ({ page, isMobile }) => {
      test.skip(isMobile, "same heading at every screen size");
      await page.goto("/");
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toHaveCount(1);
      await expect(heading).toHaveText(translations[language.toLowerCase()].home.heading);
    });
  });
}
