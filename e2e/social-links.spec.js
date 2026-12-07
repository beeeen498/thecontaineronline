// ─── Social links point to the shop's real pages ──────────────
import { test, expect, LANGUAGES } from "./fixtures";
import { FACEBOOK_URL, INSTAGRAM_URL } from "../src/lib/socialLinks.js";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("home page and footer link to Facebook and Instagram", async ({ page }) => {
      await page.goto("/");
      for (const area of [page.locator(".hero"), page.locator("footer")]) {
        await expect(area.getByRole("link", { name: "Facebook" })).toHaveAttribute("href", FACEBOOK_URL);
        await expect(area.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", INSTAGRAM_URL);
      }
    });
  });
}
