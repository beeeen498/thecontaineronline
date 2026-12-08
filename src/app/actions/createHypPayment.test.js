// ─── Checkout bot protection (issue #48) ──────────────────────
// The server must check Cloudflare's "are you human" token and the
// per-visitor limit BEFORE a Shopify draft order is created, and a
// real shopper must still get Hyp's payment page. Shopify, Hyp and
// Cloudflare are replaced with fakes: nothing outside is called.
import { beforeEach, describe, expect, it, vi } from "vitest";

let visitorIp = "1.1.1.1";
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": visitorIp }),
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock("@/lib/turnstile", () => ({
  verifyTurnstile: vi.fn(async (token) => token === "human"),
}));
vi.mock("@/lib/shopifyQueries", () => ({
  getCart: vi.fn(async () => ({
    lines: { edges: [{ node: { merchandise: { id: "gid://shopify/ProductVariant/1" }, quantity: 1 } }] },
  })),
  getVariantPricing: vi.fn(async () => ({
    "gid://shopify/ProductVariant/1": { names: { Hebrew: "פריט בדיקה", English: "Test item" }, inStock: 1, israelPrice: 89, globalPrice: 25 },
  })),
  getCustomer: vi.fn(),
}));
vi.mock("@/lib/shopifyAdmin", () => ({
  createDraftOrder: vi.fn(async () => ({ id: "gid://shopify/DraftOrder/123" })),
}));

const { createHypPayment } = await import("./createHypPayment");
const { createDraftOrder } = await import("@/lib/shopifyAdmin");
const { getVariantPricing } = await import("@/lib/shopifyQueries");

const checkout = (turnstileToken, language = "English") =>
  createHypPayment({
    cartId: "gid://shopify/Cart/abc",
    language,
    turnstileToken,
    details: {
      firstName: "Test",
      lastName: "Shopper",
      email: "test@example.com",
      phone: "+972 50 000 0000",
      country: "IL",
      address1: "1 Test Street",
      city: "Tel Aviv",
    },
  });

let nextIp = 1;
beforeEach(() => {
  visitorIp = `10.0.0.${nextIp++}`; // a new visitor per test: the limit is shared
  vi.mocked(createDraftOrder).mockClear();
  // Hyp's signing service answers with the signed payment details
  vi.stubGlobal("fetch", vi.fn(async () => new Response("signed=1&CCode=0")));
});

describe("createHypPayment bot protection", () => {
  it("a real shopper gets Hyp's payment page", async () => {
    const result = await checkout("human");
    expect(result).toEqual({ success: true, paymentUrl: "https://pay.hyp.co.il/p/?signed=1&CCode=0" });
    expect(createDraftOrder).toHaveBeenCalledOnce();
  });

  it("refuses a missing or failed human check, with no draft order", async () => {
    expect(await checkout(undefined)).toEqual({ success: false, error: "captcha" });
    expect(await checkout("bot")).toEqual({ success: false, error: "captcha" });
    expect(createDraftOrder).not.toHaveBeenCalled();
  });

  it("allows 5 checkouts per visitor, then refuses with no draft order", async () => {
    for (let i = 0; i < 5; i++) expect((await checkout("human")).success).toBe(true);
    createDraftOrder.mockClear();
    expect(await checkout("human")).toEqual({ success: false, error: "rate_limited" });
    expect(createDraftOrder).not.toHaveBeenCalled();
  });
});

// Hyp's page shows the item line (`Info`) in the shopper's language (#50)
describe("createHypPayment item names", () => {
  const sentInfo = () => new URL(fetch.mock.calls[0][0]).searchParams.get("Info");

  it("sends the Hebrew name to Hebrew shoppers", async () => {
    await checkout("human", "Hebrew");
    expect(sentInfo()).toBe("1 × פריט בדיקה");
  });

  it("sends the English name to English shoppers", async () => {
    await checkout("human", "English");
    expect(sentInfo()).toBe("1 × Test item");
  });
});

// A cart saved days ago may hold an item that has since sold (#17)
describe("createHypPayment stock check", () => {
  it("refuses an item that sold out, with no draft order", async () => {
    vi.mocked(getVariantPricing).mockResolvedValueOnce({
      "gid://shopify/ProductVariant/1": { names: { Hebrew: "א", English: "A" }, inStock: 0, israelPrice: 89, globalPrice: 25 },
    });
    expect(await checkout("human")).toEqual({ success: false, error: "out_of_stock" });
    expect(createDraftOrder).not.toHaveBeenCalled();
  });
});
