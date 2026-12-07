// ─── Prices look the same everywhere ──────────────────────────
// Every visible price has the right currency sign (₪ in Hebrew,
// $ in English) and a thousands separator: "₪1,200", "$49.90".
import { test, expect, openFirstProduct } from "./fixtures";

const FORMAT = {
  Hebrew: /^₪\d{1,3}(,\d{3})*(\.\d{2})?$/,
  English: /^\$\d{1,3}(,\d{3})*(\.\d{2})?$/,
};

async function expectPrices(locator, format) {
  await expect(locator.first()).toBeVisible();
  const texts = (await locator.allTextContents()).map((t) => t.trim()).filter(Boolean);
  expect(texts.length).toBeGreaterThan(0);
  for (const text of texts) expect(text).toMatch(format);
}

for (const language of ["English", "Hebrew"]) {
  test.describe(language, () => {
    test.use({ language });

    test("store, product page and 'You May Also Like' show formatted prices", async ({ page }) => {
      await page.goto("/fashion");
      await expectPrices(page.locator(".card__price"), FORMAT[language]);

      await openFirstProduct(page);
      await expectPrices(page.locator(".item-page__price"), FORMAT[language]);
      const related = page.locator(".you-may-also-like .card__price");
      if (await related.count()) await expectPrices(related, FORMAT[language]);
    });
  });
}
