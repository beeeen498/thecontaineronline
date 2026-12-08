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

test("the new password goes to the site's server, never straight to Shopify", async ({ page, isMobile }) => {
  test.skip(isMobile, "same at every screen size");
  const shopifyCalls = [];
  page.on("request", (req) => {
    // by where the request goes (the page's own address contains the store name too)
    if (new URL(req.url()).hostname.endsWith("myshopify.com")) shopifyCalls.push(req.url());
  });
  // The reset runs as a server action (a POST to the page itself): answer it
  // with a failure here, so nothing reaches Shopify.
  let toServer = false;
  await page.route("**/account/reset/confirm**", (route) => {
    if (route.request().method() !== "POST") return route.fallback(); // keeps the Vercel preview header (fixtures.js)
    toServer = true;
    return route.fulfill({ status: 500, body: "mocked failure" });
  });
  const link = encodeURIComponent("https://ahuqq5-af.myshopify.com/account/reset/1/fake");
  await page.goto(`/account/reset/confirm?reset_url=${link}`);
  await page.locator("#confirm-reset-page-password").fill("Abcd1");
  await page.locator("#confirm-reset-page-confirm-password").fill("Abcd1");
  await page.locator(".confirm-reset-page__submit").click();
  await expect(page.locator(".confirm-reset-page__error")).toBeVisible();
  expect(toServer).toBe(true);
  expect(shopifyCalls).toEqual([]);
});
