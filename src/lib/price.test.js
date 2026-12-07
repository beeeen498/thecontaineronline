import { describe, it, expect } from "vitest";
import { toMoney, parseGlobalPrice, parseIsraelPrice, toHypAmount, formatPrice, productPrice, orderTotal } from "@/lib/price";

describe("toMoney", () => {
  it("keeps up to 2 decimals instead of rounding to whole numbers", () => {
    expect(toMoney("49.90")).toBe(49.9);
    expect(toMoney(350)).toBe(350);
  });
  it("removes float noise from sums", () => {
    expect(toMoney(49.9 * 3)).toBe(149.7);
  });
  it("returns null for anything that isn't a number", () => {
    expect(toMoney(undefined)).toBeNull();
    expect(toMoney("abc")).toBeNull();
  });
});

describe("parseIsraelPrice", () => {
  it("keeps agorot: ₪49.90 stays 49.9, not 50", () => {
    expect(parseIsraelPrice("49.9")).toBe(49.9);
  });
  it("keeps whole prices as they are", () => {
    expect(parseIsraelPrice("1200.0")).toBe(1200);
  });
});

describe("parseGlobalPrice", () => {
  it("reads Shopify's money JSON", () => {
    expect(parseGlobalPrice('{"amount":"120.50","currency_code":"USD"}')).toBe(120.5);
  });
  it("reads a plain number", () => {
    expect(parseGlobalPrice("99")).toBe(99);
  });
  it("returns null when missing, invalid or zero", () => {
    expect(parseGlobalPrice(null)).toBeNull();
    expect(parseGlobalPrice("abc")).toBeNull();
    expect(parseGlobalPrice('{"amount":"0"}')).toBeNull();
  });
});

describe("toHypAmount", () => {
  it("sends whole amounts exactly as before", () => {
    expect(toHypAmount(350)).toBe("350");
  });
  it("sends 2 decimals when there are agorot", () => {
    expect(toHypAmount(49.9)).toBe("49.90");
    expect(toHypAmount(49.9 * 3)).toBe("149.70");
  });
});

describe("formatPrice", () => {
  it("adds the currency sign and a thousands separator", () => {
    expect(formatPrice(1200, "ILS")).toBe("₪1,200");
    expect(formatPrice(1200, "USD")).toBe("$1,200");
  });
  it("shows decimals only when there are agorot/cents", () => {
    expect(formatPrice(49.9, "ILS")).toBe("₪49.90");
  });
  it("returns an empty string for a missing amount", () => {
    expect(formatPrice(undefined, "ILS")).toBe("");
  });
});

describe("productPrice", () => {
  const product = { israelPrice: 1200, globalPrice: 350 };
  it("shows the Israel price in ₪ in Hebrew", () => {
    expect(productPrice(product, "Hebrew")).toBe("₪1,200");
  });
  it("shows the global price in $ in English", () => {
    expect(productPrice(product, "English")).toBe("$350");
  });
  it("shows nothing when the product has no price for that language", () => {
    expect(productPrice({ israelPrice: 1200, globalPrice: null }, "English")).toBe("");
  });
});

describe("orderTotal", () => {
  it("shows what the customer actually paid (from the Hyp attributes)", () => {
    const order = {
      currentTotalPrice: { amount: "1200.0", currencyCode: "ILS" },
      customAttributes: [
        { key: "hyp_amount", value: "350" },
        { key: "hyp_currency", value: "USD" },
      ],
    };
    expect(orderTotal(order)).toBe("$350");
  });
  it("falls back to Shopify's total and currency", () => {
    expect(orderTotal({ currentTotalPrice: { amount: "1200.0", currencyCode: "ILS" }, customAttributes: [] })).toBe("₪1,200");
  });
});
