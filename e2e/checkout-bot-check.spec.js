// ─── Checkout bot check ───────────────────────────────────────
// "Pay" must refuse until Cloudflare's human check has passed, so a
// bot can't create draft orders. Cloudflare is blocked here (outside
// service), so the check never passes, and the test also makes sure
// the page never calls the server to start a payment.
import { test, expect, openFirstProduct } from "./fixtures";

test("Pay refuses without the human check and starts no payment", async ({ page, isMobile }) => {
  test.skip(isMobile, "same check at every screen size");
  await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());

  await openFirstProduct(page);
  for (const group of await page.locator(".item-page__option-buttons").all()) {
    await group.locator("button:not([disabled])").first().click();
  }
  await page.locator(".item-page__cta").click();
  const drawer = page.locator(".cart-drawer");
  await expect(drawer.locator(".cart-drawer__item").first()).toBeVisible({ timeout: 15_000 });
  await drawer.locator(".cart-drawer__checkout").click();
  await page.waitForURL(/\/checkout$/);

  // The widget is only on the page when the site key was set at build time.
  test.skip((await page.locator(".turnstile").count()) === 0, "Turnstile not set up in this build");

  // Server actions are POSTs with a "next-action" header: there must be none.
  const actionCalls = [];
  page.on("request", (req) => {
    if (req.method() === "POST" && req.headers()["next-action"]) actionCalls.push(req.url());
  });

  const details = {
    firstName: "Test",
    lastName: "Shopper",
    email: "test@example.com",
    phone: "+972 50 000 0000",
    address1: "1 Test Street",
    city: "Tel Aviv",
  };
  for (const [name, value] of Object.entries(details)) {
    await page.locator(`#checkout-${name}`).fill(value);
  }
  await page.locator("#checkout-country").selectOption("IL");
  await page.locator(".checkout__btn--primary").click();

  // Cloudflare is blocked, so the page explains the check couldn't load
  await expect(page.locator(".checkout__form-error[role=alert]")).toContainText("security check couldn't load");
  expect(actionCalls).toEqual([]);
});
