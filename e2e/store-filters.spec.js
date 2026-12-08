// ─── Store filters (#28) ──────────────────────────────────────
// Picking a category puts it in the address and shows fewer (or the
// same) items; "All" removes it again.
import { test, expect } from "./fixtures";

for (const store of ["art", "fashion"]) {
  test(`${store}: a category filter goes in the address and back`, async ({ page, isMobile }) => {
    test.skip(isMobile, "sidebar filters (desktop)");
    await page.goto(`/${store}`);
    const cards = page.locator(".store-layout__cards > *");
    await expect(cards.first()).toBeVisible();
    const allCount = await cards.count();

    await page.locator(".store-filters__accordion-header").first().click();
    const options = page.locator(".store-filters__option input");
    test.skip((await options.count()) < 2, "no categories in the shop right now");
    await options.nth(1).click(); // ticks once the address updates
    await expect(page).toHaveURL(/category=/);
    await expect(options.nth(1)).toBeChecked();
    expect(await cards.count()).toBeLessThanOrEqual(allCount);

    await options.first().click();
    await expect(page).not.toHaveURL(/category=/);
  });
}
