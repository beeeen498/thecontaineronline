// ─── Security header: jsdelivr only for the widget's font (#27) ─
// Scripts and styles from cdn.jsdelivr.net (anyone can publish there)
// are not allowed; fonts only from the @fontsource folder.
import { test, expect } from "./fixtures";

test("jsdelivr is allowed only for fonts", async ({ page, isMobile }) => {
  test.skip(isMobile, "same header at every screen size");
  const res = await page.goto("/");
  const csp = Object.fromEntries(
    res.headers()["content-security-policy"].split(";").map((d) => {
      const [name, ...values] = d.trim().split(/\s+/);
      return [name, values];
    }),
  );
  for (const directive of ["script-src", "style-src"]) {
    expect(csp[directive].some((v) => v.includes("jsdelivr"))).toBe(false);
  }
  expect(csp["font-src"]).toContain("https://cdn.jsdelivr.net/npm/@fontsource/");
});
