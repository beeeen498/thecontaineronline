// ─── Accessibility: every link and button has a name ──────────
// Runs axe (the standard accessibility checker) on the main pages,
// at desktop and phone size, in both languages. Icon-only buttons
// and links need an aria-label, or screen readers say just "button".
import AxeBuilder from "@axe-core/playwright";
import { test, expect, LANGUAGES, openFirstProduct } from "./fixtures";

const PAGES = ["/", "/fashion", "/art", "/info", "/privacy", "/terms", "/checkout", "/account/login", "/account/register"];

async function checkNames(page) {
  const results = await new AxeBuilder({ page }).withRules(["link-name", "button-name"]).analyze();
  const problems = results.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`));
  expect(problems, `unnamed links/buttons on ${page.url()}`).toEqual([]);
}

for (const language of LANGUAGES) {
  test.describe(`${language}`, () => {
    test.use({ language });

    for (const path of PAGES) {
      test(`links and buttons have names: ${path}`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("load");
        await checkNames(page);
      });
    }

    test("links and buttons have names: product page", async ({ page }) => {
      await openFirstProduct(page);
      await page.waitForLoadState("load");
      await checkNames(page);
    });
  });
}
