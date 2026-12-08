// ─── SEO meta tags follow the language (#60) ──────────────────
// No cookie (new visitors and Google) → Hebrew; a saved choice wins.
import { describe, expect, it, vi } from "vitest";

let cookieValue;
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (cookieValue ? { value: cookieValue } : undefined) }),
}));
const { pageLanguage, staticPageMetadata } = await import("./seo");

describe("SEO language", () => {
  it("is Hebrew without a cookie", async () => {
    cookieValue = undefined;
    expect(await pageLanguage()).toBe("Hebrew");
    const meta = await staticPageMetadata("art", "/art");
    expect(meta.title).toBe("אמנות");
    expect(meta.openGraph).toMatchObject({ title: "אמנות | הקונטיינר", locale: "he_IL", url: "https://thecontaineronline.com/art" });
  });

  it("follows a saved English choice", async () => {
    cookieValue = "English";
    const meta = await staticPageMetadata("art", "/art");
    expect(meta.title).toBe("Art");
    expect(meta.openGraph.locale).toBe("en_US");
  });

  it("ignores an unknown cookie value", async () => {
    cookieValue = "French";
    expect(await pageLanguage()).toBe("Hebrew");
  });
});
