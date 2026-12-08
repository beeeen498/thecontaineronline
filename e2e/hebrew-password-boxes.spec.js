// ─── Hebrew login boxes (#81) ─────────────────────────────────
// Email and password are both typed left to right, and only boxes
// with the 👁 button get extra room for it.
import { test, expect } from "./fixtures";

test.use({ language: "Hebrew" });

const pages = [
  { path: "/account/login", email: "#login-page-email", password: "#login-page-password" },
  { path: "/account/register", email: "#register-page-email", password: "#register-page-password" },
];

test("reset page: both password boxes are left to right", async ({ page }) => {
  const fakeLink = encodeURIComponent("https://thecontaineronline.com/account/reset/1/fake");
  await page.goto(`/account/reset/confirm?reset_url=${fakeLink}`);
  await expect(page.locator("#confirm-reset-page-password")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("#confirm-reset-page-confirm-password")).toHaveAttribute("dir", "ltr");
});

for (const { path, email, password } of pages) {
  test(`${path}: email and password are both left to right, no gap in the email box`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator(email)).toHaveAttribute("dir", "ltr");
    await expect(page.locator(password)).toHaveAttribute("dir", "ltr");
    const pad = await page.locator(email).evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.paddingLeft, s.paddingRight];
    });
    expect(pad[0]).toBe(pad[1]);
  });
}
