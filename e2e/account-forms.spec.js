// ─── Account forms ────────────────────────────────────────────
// Real forms: Enter submits, labels are linked to their inputs,
// email is typed left-to-right in Hebrew, inputs are 16px (iPhone
// doesn't zoom), and errors are announced. The login request is
// mocked, so nothing reaches Shopify.
import { test, expect, LANGUAGES } from "./fixtures";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("login: Enter submits and the error is announced", async ({ page }) => {
      // Login runs as a server action (a POST to the page itself). Answer it
      // here with a failure, so nothing is sent to Shopify.
      let submitted = false;
      await page.route("**/account/login", (route) => {
        if (route.request().method() !== "POST") return route.fallback(); // fallback, not continue: keeps the Vercel preview header (fixtures.js)
        submitted = true;
        return route.fulfill({ status: 500, body: "mocked failure" });
      });
      await page.goto("/account/login");

      const email = page.locator("#login-page-email");
      await expect(page.getByLabel(language === "Hebrew" ? "אימייל" : "Email")).toBeVisible();
      await expect(email).toHaveAttribute("dir", "ltr");
      expect(await email.evaluate((el) => getComputedStyle(el).fontSize)).toBe("16px");

      await email.fill("no-such-customer@example.com");
      await page.locator("#login-page-password").fill("WrongPass1");
      await page.locator("#login-page-password").press("Enter");

      await expect(page.locator(".login-page__error[role=alert]")).toBeVisible({ timeout: 15_000 });
      expect(submitted).toBe(true);
    });

    test("register and reset: labels are linked, email is left-to-right", async ({ page }) => {
      for (const path of ["/account/register", "/account/reset"]) {
        await page.goto(path);
        const email = page.getByLabel(language === "Hebrew" ? "אימייל" : "Email", { exact: true });
        await expect(email).toHaveAttribute("type", "email");
        await expect(email).toHaveAttribute("dir", "ltr");
        expect(await email.evaluate((el) => getComputedStyle(el).fontSize)).toBe("16px");
      }
    });
  });
}
