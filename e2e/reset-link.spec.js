// ─── Password-reset link check (#27) ──────────────────────────
// A reset link that doesn't point to this shop shows "Invalid link"
// instead of the new-password form.
import { test, expect } from "./fixtures";

test("a foreign reset link is refused", async ({ page, isMobile }) => {
  test.skip(isMobile, "same at every screen size");
  await page.goto("/account/reset/confirm?reset_url=" + encodeURIComponent("https://evil.example/account/reset/1/abc"));
  await expect(page.getByRole("heading", { name: "Invalid Link" })).toBeVisible();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});
