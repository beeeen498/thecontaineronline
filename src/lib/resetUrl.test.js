import { describe, expect, it } from "vitest";
import { isShopResetUrl } from "./resetUrl";

const store = "shop.myshopify.com";

describe("isShopResetUrl", () => {
  it("accepts this shop's reset addresses", () => {
    expect(isShopResetUrl("https://shop.myshopify.com/account/reset/123/abc", store)).toBe(true);
    expect(isShopResetUrl("https://thecontaineronline.com/account/reset/123/abc", store)).toBe(true);
  });

  it("refuses other sites, http, other paths and junk", () => {
    expect(isShopResetUrl("https://evil.com/account/reset/123/abc", store)).toBe(false);
    expect(isShopResetUrl("https://shop.myshopify.com.evil.com/account/reset/1/a", store)).toBe(false);
    expect(isShopResetUrl("http://shop.myshopify.com/account/reset/123/abc", store)).toBe(false);
    expect(isShopResetUrl("https://shop.myshopify.com/admin", store)).toBe(false);
    expect(isShopResetUrl("not a url", store)).toBe(false);
    expect(isShopResetUrl(null, store)).toBe(false);
  });

  it("accepts the store's permanent address used in Shopify's reset emails", () => {
    // The site knows the store as the-container-8482, Shopify's emails use ahuqq5-af (same store)
    expect(isShopResetUrl("https://ahuqq5-af.myshopify.com/account/reset/123/abc", "the-container-8482.myshopify.com")).toBe(true);
  });
});
