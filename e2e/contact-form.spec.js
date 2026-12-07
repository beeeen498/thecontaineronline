// ─── Contact form ─────────────────────────────────────────────
// Fields have names for screen readers and autofill, email/phone are
// typed left-to-right in both languages, and empty fields are marked
// invalid with their error linked. Nothing is sent (no email, no
// Cloudflare check): the test only submits an empty form.
import { test, expect, LANGUAGES } from "./fixtures";
import { translations } from "../src/translations/index.js";

for (const language of LANGUAGES) {
  test.describe(language, () => {
    test.use({ language });

    test("fields are labelled, email/phone left-to-right, errors linked", async ({ page }) => {
      const t = translations[language.toLowerCase()].contact;
      await page.goto("/#contact");
      const form = page.locator(".contact__form");

      const email = form.getByRole("textbox", { name: t.email });
      const phone = form.getByRole("textbox", { name: t.phone });
      await expect(email).toHaveAttribute("dir", "ltr");
      await expect(phone).toHaveAttribute("dir", "ltr");
      await expect(email).toHaveAttribute("autocomplete", "email");
      await expect(phone).toHaveAttribute("autocomplete", "tel");
      await expect(form.getByRole("textbox", { name: t.fullName })).toHaveAttribute("autocomplete", "name");

      await form.locator(".contact__btn").click();
      await expect(email).toHaveAttribute("aria-invalid", "true");
      await expect(email).toHaveAccessibleDescription(t.errors.email);
    });
  });
}

// With Cloudflare unreachable, Send explains the check couldn't load
// and nothing is sent (no server call, so no email).
test("Send explains when the human check can't load, and sends nothing", async ({ page, isMobile }) => {
  test.skip(isMobile, "same check at every screen size");
  await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());
  await page.goto("/#contact");
  const form = page.locator(".contact__form");
  test.skip((await form.locator(".turnstile").count()) === 0, "Turnstile not set up in this build");

  const actionCalls = [];
  page.on("request", (req) => {
    if (req.method() === "POST" && req.headers()["next-action"]) actionCalls.push(req.url());
  });
  const t = translations.english.contact;
  await form.getByRole("textbox", { name: t.fullName }).fill("Test Visitor");
  await form.getByRole("textbox", { name: t.phone }).fill("+972 50 000 0000");
  await form.getByRole("textbox", { name: t.email }).fill("test@example.com");
  await form.locator("textarea").fill("Hello");
  await form.locator(".contact__btn").click();

  await expect(form.locator(".contact__error[role=alert]")).toHaveText(t.errors.captchaFailed);
  expect(actionCalls).toEqual([]);
});
