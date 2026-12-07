import { describe, it, expect, vi, afterEach } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("shopify client", () => {
  it("can be imported without the Shopify keys (the build doesn't need them)", async () => {
    vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "");
    vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN", "");
    await expect(import("@/lib/shopify")).resolves.toBeDefined();
  });

  it("names the missing keys when a request is made without them", async () => {
    vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", "");
    vi.stubEnv("NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN", "");
    const { default: shopify } = await import("@/lib/shopify");
    expect(() => shopify.request("{ shop { name } }")).toThrow(
      "Shopify is not set up: missing NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN, NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN",
    );
  });
});
