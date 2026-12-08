import { describe, expect, it } from "vitest";
import { cartItems, cartTotal } from "./cartItems";

const cart = {
  lines: {
    edges: [
      { node: { id: "L1", quantity: 2, merchandise: { id: "V1", title: "Default Title", product: { title: "Shopify title", handle: "vase" } } } },
      { node: { id: "L2", quantity: 1, merchandise: { id: "V9", title: "M", product: { title: "Unknown shirt", handle: "shirt", images: { edges: [{ node: { url: "s.jpg" } }] } } } } },
    ],
  },
};
const products = [
  {
    handle: "vase",
    englishName: "Mor Vase",
    hebrewName: "אגרטל מור",
    israelPrice: 89,
    globalPrice: 25,
    images: ["v.jpg"],
    variants: [{ id: "V1", quantityAvailable: 3 }],
  },
];

describe("cartItems", () => {
  it("uses the shopper's language for name and price", () => {
    const [he] = cartItems(cart, products, "Hebrew");
    expect(he).toMatchObject({ title: "אגרטל מור", price: 89, lineTotal: 178, image: "v.jpg", handle: "vase", stock: 3, variant: "" });
    const [en] = cartItems(cart, products, "English");
    expect(en).toMatchObject({ title: "Mor Vase", price: 25, lineTotal: 50 });
  });

  it("falls back to Shopify's data for products we don't know", () => {
    const [, unknown] = cartItems(cart, products, "English");
    expect(unknown).toMatchObject({ title: "Unknown shirt", variant: "M", image: "s.jpg", handle: "shirt", lineTotal: null });
  });

  it("totals only priced lines, and handles an empty cart", () => {
    expect(cartTotal(cartItems(cart, products, "Hebrew"))).toBe(178);
    expect(cartItems(null, products, "Hebrew")).toEqual([]);
  });
});
